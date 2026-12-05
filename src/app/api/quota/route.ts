import { NextResponse } from "next/server";
import { getQuota } from "@/lib/server/quota";

export const runtime = "nodejs";

const DAILY_LIMIT = Math.min(
  25,
  Math.max(1, Number(process.env.DEFAULT_DAILY_LIMIT) || 25),
);
const TIMEZONE = process.env.DEFAULT_TIMEZONE || "Asia/Kolkata";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const organizationId = url.searchParams.get("organizationId") || "demo-org";
  const snapshot = await getQuota(organizationId, DAILY_LIMIT, TIMEZONE);
  return NextResponse.json(snapshot);
}
