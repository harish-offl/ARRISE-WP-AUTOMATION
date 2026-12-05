"use client";

import * as React from "react";
import { toast } from "sonner";
import { Download, Search, ScrollText } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import { toExcelRows } from "@/lib/analytics";
import { formatDateTime } from "@/lib/utils";
import type { CampaignMessage } from "@/lib/types";

const PAGE_SIZE = 15;
const statuses = ["all", "queued", "sent", "delivered", "read", "failed"];

export default function LogsPage() {
  const { data } = useStore();
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [campaignFilter, setCampaignFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [detail, setDetail] = React.useState<CampaignMessage | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.messages]
      .filter((message) => {
        if (status !== "all" && message.status !== status) return false;
        if (campaignFilter !== "all" && message.campaignId !== campaignFilter) return false;
        if (q) {
          const haystack = `${message.contactName} ${message.phone} ${message.body}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [data.messages, query, status, campaignFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  React.useEffect(() => setPage(1), [query, status, campaignFilter]);

  const exportExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const sheet = XLSX.utils.json_to_sheet(toExcelRows(filtered, data));
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Message logs");
      XLSX.writeFile(book, `arrisedigital-message-logs-${new Date().toISOString().slice(0, 10)}.xlsx`);
      toast.success("Message logs exported");
    } catch {
      toast.error("Could not export message logs.");
    }
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Message Logs"
        description="Every tracked message with provider status. Delivery details reflect the active provider's capabilities."
        actions={
          <Button variant="secondary" onClick={exportExcel}>
            <Download className="h-4 w-4" /> Export Excel
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-col gap-2 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search contact, phone, or message…"
                className="pl-9"
              />
            </div>
            <Select value={status} onChange={(event) => setStatus(event.target.value)} className="lg:w-40">
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item === "all" ? "All statuses" : item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </Select>
            <Select value={campaignFilter} onChange={(event) => setCampaignFilter(event.target.value)} className="lg:w-64">
              <option value="all">All campaigns</option>
              {data.campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name}
                </option>
              ))}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={ScrollText} title="No messages match these filters" description="Try a different search or status." />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-2">Contact</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead className="pr-2 text-right">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((message) => (
                    <TableRow key={message.id} className="cursor-pointer" onClick={() => setDetail(message)}>
                      <TableCell className="pl-2 font-medium">{message.contactName}</TableCell>
                      <TableCell className="max-w-[220px] truncate text-xs text-[var(--muted)]">
                        {data.campaigns.find((campaign) => campaign.id === message.campaignId)?.name ?? "Direct"}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{message.phone}</TableCell>
                      <TableCell><StatusBadge status={message.status} /></TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-[var(--muted)]">
                        {formatDateTime(message.createdAt, data.settings.timezone)}
                      </TableCell>
                      <TableCell className="pr-2 text-right text-xs text-[var(--primary-strong)]">View</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-[var(--muted)]">
                  {filtered.length} message(s) · page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                    Previous
                  </Button>
                  <Button variant="secondary" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(value) => !value && setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{detail?.contactName}</DialogTitle>
            <DialogDescription>
              {detail ? `${detail.phone} · ${formatDateTime(detail.createdAt, data.settings.timezone)}` : ""}
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <StatusBadge status={detail.status} />
                <span className="text-xs text-[var(--muted)]">
                  Provider ID: {detail.providerId ?? "pending"}
                </span>
              </div>
              <div className="chat-bg rounded-xl border border-[var(--border)] p-3">
                <div className="ml-auto max-w-[94%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-sm text-[#0b1f16]">
                  <p className="whitespace-pre-wrap">{detail.body}</p>
                </div>
              </div>
              {detail.error && (
                <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[var(--danger)]">{detail.error}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
