import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "primary",
  trend,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon: LucideIcon;
  accent?: "primary" | "blue" | "amber" | "violet" | "red" | "slate";
  trend?: React.ReactNode;
}) {
  const accents: Record<string, string> = {
    primary: "bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]",
    blue: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
    amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    violet: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    red: "bg-red-500/12 text-red-600 dark:text-red-400",
    slate: "bg-slate-500/12 text-slate-600 dark:text-slate-400",
  };
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{label}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {hint && <p className="text-xs text-[var(--muted)]">{hint}</p>}
        </div>
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend && <div className="mt-3">{trend}</div>}
    </div>
  );
}
