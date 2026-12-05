"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  Download,
  Eye,
  Gauge,
  MessageCircle,
  Send,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { DeliveryBarChart, MessageActivityChart, StatusDonut } from "@/components/charts";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import {
  activitySeries,
  statusBreakdown,
  toExcelRows,
} from "@/lib/analytics";
import { dayKey } from "@/lib/quota";
import { formatDate, pct } from "@/lib/utils";

export default function AnalyticsPage() {
  const { data, todayUsage } = useStore();
  const [range, setRange] = React.useState("30");
  const [campaignFilter, setCampaignFilter] = React.useState("all");
  const [groupFilter, setGroupFilter] = React.useState("all");

  const filteredMessages = React.useMemo(() => {
    const cutoff = Date.now() - Number(range) * 86_400_000;
    const groupContactIds =
      groupFilter === "all"
        ? null
        : new Set(
            data.contacts
              .filter((contact) => contact.groupIds.includes(groupFilter))
              .map((contact) => contact.id),
          );
    return data.messages.filter((message) => {
      if (new Date(message.createdAt).getTime() < cutoff) return false;
      if (campaignFilter !== "all" && message.campaignId !== campaignFilter) return false;
      if (groupContactIds && !groupContactIds.has(message.contactId)) return false;
      return true;
    });
  }, [data.messages, data.contacts, range, campaignFilter, groupFilter]);

  const scopedData = React.useMemo(
    () => ({ ...data, messages: filteredMessages }),
    [data, filteredMessages],
  );

  const series = activitySeries(scopedData, Number(range), data.settings.timezone);
  const breakdown = statusBreakdown(scopedData);
  const sent = filteredMessages.filter((m) => m.status !== "failed" && m.status !== "queued").length;
  const delivered = filteredMessages.filter((m) => m.status === "delivered" || m.status === "read").length;
  const read = filteredMessages.filter((m) => m.status === "read").length;
  const failed = filteredMessages.filter((m) => m.status === "failed").length;
  const deliveryRate = sent ? Math.round((delivered / sent) * 1000) / 10 : 0;
  const replyRate = data.conversations.length
    ? Math.round(
        (data.conversations.filter((c) => c.messages.some((m) => m.direction === "inbound")).length /
          data.conversations.length) *
          1000,
      ) / 10
    : 0;

  const campaignsShown = data.campaigns.filter(
    (campaign) => campaignFilter === "all" || campaign.id === campaignFilter,
  );

  const exportExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const rows = toExcelRows(filteredMessages, data);
      const sheet = XLSX.utils.json_to_sheet(rows);
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Messages");
      const summary = [
        { Metric: "Range (days)", Value: range },
        { Metric: "Messages sent", Value: sent },
        { Metric: "Delivered", Value: delivered },
        { Metric: "Read", Value: read },
        { Metric: "Failed", Value: failed },
        { Metric: "Delivery rate %", Value: deliveryRate },
        { Metric: "Reply rate %", Value: replyRate },
      ];
      XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(summary), "Summary");
      XLSX.writeFile(book, `arrisedigital-analytics-${dayKey()}.xlsx`);
      toast.success("Analytics exported to Excel");
    } catch {
      toast.error("Could not export the analytics file.");
    }
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Campaign Analytics"
        description="Measure delivery, engagement, and daily quota utilisation across campaigns."
        actions={
          <Button variant="secondary" onClick={exportExcel}>
            <Download className="h-4 w-4" /> Export Excel
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row">
        <Select value={range} onChange={(event) => setRange(event.target.value)} className="sm:w-40">
          <option value="7">Last 7 days</option>
          <option value="14">Last 14 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </Select>
        <Select value={campaignFilter} onChange={(event) => setCampaignFilter(event.target.value)} className="sm:w-64">
          <option value="all">All campaigns</option>
          {data.campaigns.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>
              {campaign.name}
            </option>
          ))}
        </Select>
        <Select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} className="sm:w-56">
          <option value="all">All lead groups</option>
          {data.groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Sent" value={sent} icon={Send} accent="primary" />
        <StatCard label="Delivered" value={delivered} icon={BadgeCheck} accent="blue" />
        <StatCard label="Read" value={read} icon={Eye} accent="violet" />
        <StatCard label="Failed" value={failed} icon={AlertTriangle} accent="red" />
        <StatCard label="Delivery rate" value={`${deliveryRate}%`} icon={Gauge} accent="amber" />
        <StatCard label="Reply rate" value={`${replyRate}%`} icon={MessageCircle} accent="slate" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Daily messaging activity</CardTitle>
            <CardDescription>Sent vs delivered in the selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <MessageActivityChart data={series} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status breakdown</CardTitle>
            <CardDescription>Filtered messages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <StatusDonut data={breakdown} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sent vs delivered</CardTitle>
            <CardDescription>Failed messages are shown separately</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <DeliveryBarChart data={series} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Daily quota utilisation</CardTitle>
            <CardDescription>Today · {data.settings.timezone}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{Math.round((todayUsage.used / todayUsage.limit) * 100)}%</span>
              <span className="text-sm text-[var(--muted)]">of daily cap</span>
            </div>
            <div className="space-y-2">
              {[
                { label: "Sent today", value: todayUsage.sent },
                { label: "Reserved", value: todayUsage.reserved },
                { label: "Remaining", value: todayUsage.remaining },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                  <span className="text-[var(--muted)]">{item.label}</span>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[var(--muted)]">
              Quota resets at midnight in {data.settings.timezone}. The cap cannot be bypassed by creating
              another campaign.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Campaign performance</CardTitle>
          <CardDescription>Per-campaign delivery inside the selected filters</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Sent</TableHead>
                <TableHead className="text-right">Delivered</TableHead>
                <TableHead className="text-right">Read</TableHead>
                <TableHead className="text-right">Failed</TableHead>
                <TableHead className="pr-5 text-right">Delivery rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaignsShown.map((campaign) => {
                const messages = filteredMessages.filter((message) => message.campaignId === campaign.id);
                const cSent = messages.filter((m) => m.status !== "failed" && m.status !== "queued").length;
                const cDelivered = messages.filter((m) => m.status === "delivered" || m.status === "read").length;
                const cRead = messages.filter((m) => m.status === "read").length;
                const cFailed = messages.filter((m) => m.status === "failed").length;
                return (
                  <TableRow key={campaign.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{campaign.name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {formatDate(campaign.createdAt, data.settings.timezone)}
                      </p>
                    </TableCell>
                    <TableCell className="capitalize text-sm">{campaign.status}</TableCell>
                    <TableCell className="text-right">{cSent}</TableCell>
                    <TableCell className="text-right">{cDelivered}</TableCell>
                    <TableCell className="text-right">{cRead}</TableCell>
                    <TableCell className="text-right">
                      {cFailed > 0 ? <span className="text-[var(--danger)]">{cFailed}</span> : 0}
                    </TableCell>
                    <TableCell className="pr-5 text-right font-semibold">
                      {cSent ? `${pct(cDelivered, cSent)}%` : "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
              {campaignsShown.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-sm text-[var(--muted)]">
                    No campaigns match these filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
