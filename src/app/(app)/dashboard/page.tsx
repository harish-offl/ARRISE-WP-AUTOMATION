"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Send,
  UserCheck,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { QuotaMeter } from "@/components/quota-meter";
import { StatCard } from "@/components/stat-card";
import { DeliveryBarChart, MessageActivityChart, StatusDonut } from "@/components/charts";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import {
  activitySeries,
  campaignStats,
  overallStats,
  statusBreakdown,
} from "@/lib/analytics";
import { formatDate, timeAgo } from "@/lib/utils";

export default function DashboardPage() {
  const { data, todayUsage } = useStore();
  const stats = overallStats(data);
  const daily = activitySeries(data, 14, data.settings.timezone);
  const weekly = activitySeries(data, 30, data.settings.timezone);
  const breakdown = statusBreakdown(data);

  const recentCampaigns = [...data.campaigns]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const openFollowUps = data.followUps.filter((f) => f.status === "open").slice(0, 4);
  const recentActivity = data.auditLogs.slice(0, 5);

  return (
    <div className="animate-float-in space-y-6">
      <PageHeader
        title="Dashboard"
        description="Your WhatsApp outreach at a glance — leads, campaigns, delivery, and today's 25-message safety cap."
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/import">
                <FileSpreadsheet className="h-4 w-4" /> Import leads
              </Link>
            </Button>
            <Button asChild>
              <Link href="/campaigns">
                <Plus className="h-4 w-4" /> New campaign
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <QuotaMeter />
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <StatCard
            label="Total leads"
            value={stats.totalLeads}
            hint={`${stats.suppressed} suppressed`}
            icon={Users}
            accent="primary"
          />
          <StatCard
            label="Eligible contacts"
            value={stats.eligibleContacts}
            hint="Consented & not opted out"
            icon={UserCheck}
            accent="blue"
          />
          <StatCard
            label="Sent today"
            value={`${todayUsage.sent}/${todayUsage.limit}`}
            hint={`${todayUsage.remaining} remaining`}
            icon={Send}
            accent={todayUsage.remaining === 0 ? "red" : "violet"}
          />
          <StatCard
            label="Campaigns completed"
            value={stats.campaignsCompleted}
            hint={`${data.campaigns.filter((c) => c.status === "running").length} running`}
            icon={CheckCircle2}
            accent="amber"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Delivery rate" value={`${stats.deliveryRate}%`} hint={`${stats.delivered} delivered`} icon={BadgeCheck} accent="primary" />
        <StatCard label="Reply rate" value={`${stats.replyRate}%`} hint={`${stats.replies} replies`} icon={MessageCircle} accent="blue" />
        <StatCard label="Failed messages" value={stats.failed} hint="Provider-reported" icon={AlertTriangle} accent="red" />
        <StatCard label="Messages sent" value={stats.messagesSent} hint="All time" icon={Activity} accent="slate" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Messaging activity</CardTitle>
              <CardDescription>Sent vs delivered over the last 14 days</CardDescription>
            </div>
            <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--muted)]">
              {data.settings.timezone}
            </span>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <MessageActivityChart data={daily} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status breakdown</CardTitle>
            <CardDescription>All tracked messages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <StatusDonut data={breakdown} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {breakdown.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-[var(--muted)]">{item.name}</span>
                  <span className="ml-auto font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent campaigns</CardTitle>
              <CardDescription>Latest outreach batches and delivery status</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/campaigns">
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Campaign</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Sent</TableHead>
                  <TableHead className="text-right">Delivered</TableHead>
                  <TableHead className="text-right">Failed</TableHead>
                  <TableHead className="pr-5 text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentCampaigns.map((campaign) => {
                  const campaignMetrics = campaignStats(data, campaign.id);
                  return (
                    <TableRow key={campaign.id}>
                      <TableCell className="pl-5">
                        <Link href="/campaigns" className="font-medium hover:text-[var(--primary-strong)]">
                          {campaign.name}
                        </Link>
                        <p className="text-xs text-[var(--muted)]">
                          {data.groups.find((g) => g.id === campaign.groupId)?.name ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-[var(--muted)]">
                        {formatDate(campaign.createdAt, data.settings.timezone)}
                      </TableCell>
                      <TableCell className="text-right text-sm">{campaignMetrics.sent}</TableCell>
                      <TableCell className="text-right text-sm">{campaignMetrics.delivered}</TableCell>
                      <TableCell className="text-right text-sm">
                        {campaignMetrics.failed > 0 ? (
                          <span className="text-[var(--danger)]">{campaignMetrics.failed}</span>
                        ) : (
                          0
                        )}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <StatusBadge status={campaign.status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Follow-ups</CardTitle>
                <CardDescription>Keep the pipeline warm</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/follow-ups">
                  <CalendarClock className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {openFollowUps.map((followUp) => {
                const contact = data.contacts.find((c) => c.id === followUp.contactId);
                return (
                  <div key={followUp.id} className="flex items-start gap-2.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{contact?.businessName ?? "Contact"}</p>
                      <p className="line-clamp-2 text-xs text-[var(--muted)]">{followUp.note}</p>
                    </div>
                  </div>
                );
              })}
              {openFollowUps.length === 0 && (
                <p className="text-sm text-[var(--muted)]">No open follow-ups.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary-strong)]" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.action}</p>
                    <p className="line-clamp-2 text-xs text-[var(--muted)]">{item.detail}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--muted)]">{timeAgo(item.createdAt)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly delivery performance</CardTitle>
          <CardDescription>Sent, delivered, and failed messages over 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[260px] w-full">
            <DeliveryBarChart data={weekly.filter((_, index) => index % 2 === 0)} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
