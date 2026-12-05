"use client";

import { Gauge, Lock, ShieldCheck, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { Progress } from "@/components/ui/progress";
import { nextMidnight } from "@/lib/quota";
import { cn } from "@/lib/utils";

export function QuotaMeter({ compact = false }: { compact?: boolean }) {
  const { todayUsage, data } = useStore();
  const percent = Math.round((todayUsage.used / Math.max(1, todayUsage.limit)) * 100);
  const atLimit = todayUsage.remaining === 0;
  const resetTime = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: data.settings.timezone,
  }).format(new Date(nextMidnight(data.settings.timezone)));

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]",
        atLimit ? "border-red-500/40" : "border-[var(--border)]",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl",
          atLimit ? "bg-red-500/20" : "bg-[var(--primary)]/20",
        )}
      />
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Gauge className="h-3.5 w-3.5" />
            Daily message limit
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={cn("text-4xl font-black tracking-tight", atLimit && "text-[var(--danger)]")}>
              {todayUsage.remaining}
            </span>
            <span className="text-sm font-medium text-[var(--muted)]">
              of {todayUsage.limit} remaining
            </span>
          </div>
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
            atLimit
              ? "bg-red-500/12 text-[var(--danger)]"
              : "bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]",
          )}
        >
          {atLimit ? <Lock className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Progress
          value={percent}
          className="h-3"
          indicatorClassName={atLimit ? "bg-[var(--danger)]" : percent > 80 ? "bg-amber-500" : undefined}
        />
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--text)]">
            {todayUsage.sent} sent · {todayUsage.reserved} reserving
          </span>
          <span className="text-[var(--muted)]">{percent}% used</span>
        </div>
      </div>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2 py-1">
            <Timer className="h-3 w-3" />
            Resets {resetTime} · {data.settings.timezone}
          </span>
          {atLimit && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-1 font-medium text-[var(--danger)]">
              <Lock className="h-3 w-3" /> Sending paused until reset
            </span>
          )}
        </div>
      )}
    </div>
  );
}
