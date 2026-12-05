"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  ChevronLeft,
  CircleHelp,
  Contact,
  FileSpreadsheet,
  Gauge,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  MessageSquareText,
  Moon,
  Search,
  Send,
  Settings,
  Sparkles,
  Sun,
  Users,
  UsersRound,
  Waypoints,
  Wifi,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { useTheme } from "@/components/theme-provider";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string };
type NavGroup = { title: string; items: NavItem[] };

const navigation: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Communication",
    items: [
      { label: "WhatsApp Connection", href: "/connection", icon: Wifi },
      { label: "Inbox", href: "/inbox", icon: Inbox },
      { label: "Campaigns", href: "/campaigns", icon: Send },
      { label: "Message Templates", href: "/templates", icon: MessageSquareText },
      { label: "Automation Workflows", href: "/automation", icon: Waypoints },
    ],
  },
  {
    title: "Lead Management",
    items: [
      { label: "Contacts", href: "/contacts", icon: Users },
      { label: "Lead Groups", href: "/groups", icon: UsersRound },
      { label: "Excel Import", href: "/import", icon: FileSpreadsheet },
    ],
  },
  {
    title: "Analytics",
    items: [
      { label: "Campaign Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Message Logs", href: "/logs", icon: ArrowLeftRight },
      { label: "Follow-ups", href: "/follow-ups", icon: Contact },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Documentation", href: "/docs", icon: BookOpen },
    ],
  },
];

const flatNav = navigation.flatMap((group) => group.items);

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 px-1">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] shadow-[0_8px_24px_-8px_rgba(37,211,102,0.9)]">
        <span className="text-xl font-black text-[#052e26]">A</span>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight tracking-tight">Arrise Digital</p>
          <p className="truncate text-[11px] font-medium text-[var(--muted)]">WhatsApp Automation</p>
        </div>
      )}
    </Link>
  );
}

function QuotaMiniCard() {
  const { todayUsage, data } = useStore();
  const percent = Math.round((todayUsage.used / Math.max(1, todayUsage.limit)) * 100);
  const atLimit = todayUsage.remaining === 0;
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
        <span>Daily quota</span>
        <span className={cn(atLimit ? "text-[var(--danger)]" : "text-[var(--primary-strong)]")}>
          {todayUsage.used}/{todayUsage.limit}
        </span>
      </div>
      <Progress
        value={percent}
        indicatorClassName={atLimit ? "bg-[var(--danger)]" : undefined}
        className="h-2"
      />
      <p className="mt-2 text-xs text-[var(--muted)]">
        {atLimit ? (
          <span className="font-medium text-[var(--danger)]">Limit reached · resets at midnight</span>
        ) : (
          <>
            <span className="font-semibold text-[var(--text)]">{todayUsage.remaining}</span> messages
            left today
          </>
        )}
      </p>
      <p className="mt-1 truncate text-[10px] text-[var(--muted)]">{data.settings.timezone}</p>
    </div>
  );
}

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { data } = useStore();
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center justify-between px-4 py-5", collapsed && "justify-center px-2")}>
        <Brand collapsed={collapsed} />
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 hide-scrollbar">
        {navigation.map((group) => (
          <div key={group.title} className="space-y-1">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]"
                      : "text-[var(--text-soft)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]",
                  )}
                >
                  <Icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-[var(--primary-strong)]")} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {!collapsed && item.href === "/inbox" && data.conversations.some((c) => c.unread > 0) && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 text-[10px] font-bold text-[#052e26]">
                      {data.conversations.reduce((sum, c) => sum + c.unread, 0)}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="space-y-3 border-t border-[var(--border)] p-3">
        {!collapsed && <QuotaMiniCard />}
        <div className={cn("flex items-center gap-3 rounded-xl p-2", collapsed && "justify-center")}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-3)] text-xs font-bold">
            AD
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">Arrise Digital</p>
              <p className="truncate text-[11px] text-[var(--muted)]">Workspace admin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { todayUsage, data } = useStore();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const active = flatNav.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const atLimit = todayUsage.remaining === 0;

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] transition-[width] duration-300 md:flex md:flex-col",
          collapsed ? "w-[76px]" : "w-[264px]",
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-[var(--border)] bg-[var(--sidebar)] shadow-2xl animate-float-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface-2)]"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 md:px-6">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[var(--text-soft)] hover:bg-[var(--surface-2)] md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCollapsed((value) => !value)}
              className="hidden rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-2)] md:block"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft
                className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")}
              />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                Arrise Digital
              </p>
              <h1 className="truncate text-base font-bold tracking-tight md:text-lg">
                {active?.label ?? "Workspace"}
              </h1>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                router.push(`/contacts${search ? `?q=${encodeURIComponent(search)}` : ""}`);
              }}
              className="hidden lg:block"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search contacts…"
                  className="h-9 w-64 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]"
                />
              </div>
            </form>

            <Link
              href="/connection"
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:flex",
                data.connection.provider === "demo"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              )}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
              </span>
              {data.connection.provider === "demo" ? "Demo mode" : "Connected"}
            </Link>

            <div
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:flex",
                atLimit
                  ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                  : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-soft)]",
              )}
              title="Daily application-level message cap"
            >
              <Gauge className="h-3.5 w-3.5" />
              {todayUsage.sent}/{todayUsage.limit}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="shrink-0"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] text-xs font-bold text-[var(--primary-strong)]">
              AD
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-6 md:py-8">
          {children}
        </main>

        <footer className="border-t border-[var(--border)] px-6 py-4 text-xs text-[var(--muted)]">
          <div className="flex flex-col items-start justify-between gap-1 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Arrise Digital — Partners in Progress</span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
              25 messages/day application cap · Asia/Kolkata
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
          {badge}
        </div>
        {description && <p className="max-w-2xl text-sm text-[var(--muted)]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function InfoHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
      <CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary-strong)]" />
      <span>{children}</span>
    </div>
  );
}
