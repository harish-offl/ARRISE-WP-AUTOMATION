import "server-only";
import { dayKey, DEFAULT_TIMEZONE } from "@/lib/quota";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

type QuotaRecord = { day: string; sent: number; reserved: number };

type GlobalState = {
  __arrisedigitalQuota?: Map<string, QuotaRecord>;
  __arrisedigitalIdempotency?: Map<string, { ok: boolean; providerId: string | null; status: string; error?: string }>;
};

const globalState = globalThis as unknown as GlobalState;

function memory(): Map<string, QuotaRecord> {
  if (!globalState.__arrisedigitalQuota) globalState.__arrisedigitalQuota = new Map();
  return globalState.__arrisedigitalQuota;
}

function idempotencyStore() {
  if (!globalState.__arrisedigitalIdempotency) globalState.__arrisedigitalIdempotency = new Map();
  return globalState.__arrisedigitalIdempotency;
}

export type QuotaSnapshot = {
  day: string;
  sent: number;
  reserved: number;
  used: number;
  remaining: number;
  limit: number;
  source: "supabase" | "memory";
};

function key(organizationId: string, day: string) {
  return `${organizationId}:${day}`;
}

export async function getQuota(
  organizationId: string,
  limit: number,
  timeZone = DEFAULT_TIMEZONE,
): Promise<QuotaSnapshot> {
  const day = dayKey(new Date(), timeZone);
  const admin = getSupabaseAdmin();
  if (admin) {
    try {
      const { data } = await admin
        .from("daily_message_usage")
        .select("sent_count, reserved_count")
        .eq("organization_id", organizationId)
        .eq("usage_date", day)
        .maybeSingle();
      const sent = Number(data?.sent_count ?? 0);
      const reserved = Number(data?.reserved_count ?? 0);
      const used = sent + reserved;
      return {
        day,
        sent,
        reserved,
        used,
        remaining: Math.max(0, limit - used),
        limit,
        source: "supabase",
      };
    } catch {
      // fall through to the in-memory store
    }
  }

  const record = memory().get(key(organizationId, day)) ?? { day, sent: 0, reserved: 0 };
  const used = record.sent + record.reserved;
  return {
    day,
    sent: record.sent,
    reserved: record.reserved,
    used,
    remaining: Math.max(0, limit - used),
    limit,
    source: "memory",
  };
}

export async function reserveQuota(
  organizationId: string,
  limit: number,
  timeZone = DEFAULT_TIMEZONE,
): Promise<{ granted: boolean; day: string; remaining: number; source: "supabase" | "memory" }> {
  const day = dayKey(new Date(), timeZone);
  const admin = getSupabaseAdmin();

  if (admin) {
    try {
      // Atomic reservation implemented by the SQL function in the migration.
      const { data, error } = await admin.rpc("reserve_message_quota", {
        p_organization_id: organizationId,
        p_usage_date: day,
        p_limit: limit,
      });
      if (!error && data) {
        const row = Array.isArray(data) ? data[0] : data;
        return {
          granted: Boolean(row?.granted),
          day,
          remaining: Number(row?.remaining ?? 0),
          source: "supabase",
        };
      }
    } catch {
      // fall through to the in-memory store
    }
  }

  const store = memory();
  const record = store.get(key(organizationId, day)) ?? { day, sent: 0, reserved: 0 };
  const used = record.sent + record.reserved;
  if (used >= limit) {
    return { granted: false, day, remaining: 0, source: "memory" };
  }
  const next = { ...record, reserved: record.reserved + 1 };
  store.set(key(organizationId, day), next);
  return { granted: true, day, remaining: Math.max(0, limit - (next.sent + next.reserved)), source: "memory" };
}

export async function finalizeQuota(
  organizationId: string,
  day: string,
  outcome: "sent" | "released",
) {
  const admin = getSupabaseAdmin();
  if (admin) {
    try {
      await admin.rpc("finalize_message_quota", {
        p_organization_id: organizationId,
        p_usage_date: day,
        p_outcome: outcome,
      });
      return;
    } catch {
      // fall through to the in-memory store
    }
  }
  const store = memory();
  const record = store.get(key(organizationId, day));
  if (!record) return;
  if (outcome === "sent") {
    store.set(key(organizationId, day), {
      ...record,
      reserved: Math.max(0, record.reserved - 1),
      sent: record.sent + 1,
    });
  } else {
    store.set(key(organizationId, day), {
      ...record,
      reserved: Math.max(0, record.reserved - 1),
    });
  }
}

export function checkIdempotency(key: string) {
  return idempotencyStore().get(key);
}

export function saveIdempotency(
  key: string,
  value: { ok: boolean; providerId: string | null; status: string; error?: string },
) {
  const store = idempotencyStore();
  store.set(key, value);
  if (store.size > 5000) {
    const first = store.keys().next().value;
    if (first) store.delete(first);
  }
}
