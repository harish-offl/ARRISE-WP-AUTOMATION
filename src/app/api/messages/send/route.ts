import { NextResponse } from "next/server";
import { z } from "zod";
import { getProvider } from "@/lib/providers";
import {
  checkIdempotency,
  finalizeQuota,
  reserveQuota,
  saveIdempotency,
} from "@/lib/server/quota";

export const runtime = "nodejs";

const DAILY_LIMIT = Math.min(
  25,
  Math.max(1, Number(process.env.DEFAULT_DAILY_LIMIT) || 25),
);
const TIMEZONE = process.env.DEFAULT_TIMEZONE || "Asia/Kolkata";

const sendSchema = z.object({
  to: z.string().min(6).max(20),
  body: z.string().min(1).max(4096),
  idempotencyKey: z.string().min(8).max(120),
  organizationId: z.string().min(1).max(80).optional(),
});

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > 60;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = sendSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { to, body, idempotencyKey } = parsed.data;
  const organizationId = parsed.data.organizationId || "demo-org";

  const cached = checkIdempotency(idempotencyKey);
  if (cached) {
    return NextResponse.json({ ...cached, duplicate: true });
  }

  const reservation = await reserveQuota(organizationId, DAILY_LIMIT, TIMEZONE);
  if (!reservation.granted) {
    return NextResponse.json(
      {
        error: "daily_limit_reached",
        message: `The ${DAILY_LIMIT}-message daily limit has been reached. Sending resumes after midnight (${TIMEZONE}).`,
        limit: DAILY_LIMIT,
        remaining: 0,
        day: reservation.day,
      },
      { status: 429 },
    );
  }

  const provider = getProvider();
  const result = await provider.send({ to, body, idempotencyKey });

  if (result.ok) {
    await finalizeQuota(organizationId, reservation.day, "sent");
  } else if (result.released) {
    await finalizeQuota(organizationId, reservation.day, "released");
  }
  // If submission status is unknown (e.g. network timeout), the reservation is retained
  // conservatively to avoid exceeding the cap.

  const response = {
    ok: result.ok,
    status: result.status,
    providerId: result.providerId,
    provider: provider.id,
    error: result.error,
    limit: DAILY_LIMIT,
    remaining: result.ok ? Math.max(0, reservation.remaining) : reservation.remaining,
    day: reservation.day,
    quotaSource: reservation.source,
  };
  saveIdempotency(idempotencyKey, {
    ok: result.ok,
    providerId: result.providerId,
    status: result.status,
    error: result.error,
  });

  return NextResponse.json(response, { status: result.ok ? 200 : 502 });
}
