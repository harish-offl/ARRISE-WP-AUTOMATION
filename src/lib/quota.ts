import type { DailyUsage } from "@/lib/types";

export const DEFAULT_DAILY_LIMIT = 25;
export const DEFAULT_TIMEZONE = "Asia/Kolkata";

/**
 * Returns the calendar day in the given timezone as YYYY-MM-DD.
 * Quota resets at local midnight in the configured timezone.
 */
export function dayKey(date: Date = new Date(), timeZone = DEFAULT_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function getUsage(
  usage: DailyUsage[],
  timeZone = DEFAULT_TIMEZONE,
  limit = DEFAULT_DAILY_LIMIT,
): { day: string; sent: number; reserved: number; used: number; remaining: number; limit: number } {
  const today = dayKey(new Date(), timeZone);
  const record = usage.find((u) => u.day === today);
  const sent = record?.sent ?? 0;
  const reserved = record?.reserved ?? 0;
  const used = sent + reserved;
  return {
    day: today,
    sent,
    reserved,
    used,
    remaining: Math.max(0, limit - used),
    limit,
  };
}

export function setUsage(
  usage: DailyUsage[],
  day: string,
  mutate: (current: DailyUsage) => DailyUsage,
): DailyUsage[] {
  const existing = usage.find((u) => u.day === day) ?? { day, sent: 0, reserved: 0 };
  const next = mutate(existing);
  const others = usage.filter((u) => u.day !== day);
  return [...others, next].sort((a, b) => a.day.localeCompare(b.day));
}

export function nextMidnight(timeZone = DEFAULT_TIMEZONE): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const parts = formatter.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  const minutesUntilMidnight = (24 * 60 - (hour * 60 + minute)) % (24 * 60);
  return new Date(now.getTime() + minutesUntilMidnight * 60000).toISOString();
}
