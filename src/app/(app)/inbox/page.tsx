"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  CheckCheck,
  Inbox as InboxIcon,
  MessageSquare,
  Search,
  Send,
  ShieldOff,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { ContactAvatar } from "@/components/contact-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";

const agents = ["Unassigned", "Priya (Sales)", "Rohan (Support)", "Arrise Team"];

export default function InboxPage() {
  const { data, todayUsage, sendReply, markConversationRead, assignConversation, optOut, addFollowUp } = useStore();
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(data.conversations[0]?.id ?? null);
  const [mobileChat, setMobileChat] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const [followNote, setFollowNote] = React.useState("");
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const [followDate, setFollowDate] = React.useState(tomorrow);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const filtered = data.conversations
    .map((conversation) => ({
      conversation,
      contact: data.contacts.find((contact) => contact.id === conversation.contactId),
    }))
    .filter(({ contact }) => {
      if (!query) return true;
      const haystack = `${contact?.name ?? ""} ${contact?.businessName ?? ""} ${contact?.phone ?? ""}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    })
    .sort((a, b) => b.conversation.updatedAt.localeCompare(a.conversation.updatedAt));

  const current = data.conversations.find((conversation) => conversation.id === selectedId);
  const currentContact = data.contacts.find((contact) => contact.id === current?.contactId);
  const currentFollowUps = data.followUps.filter((followUp) => followUp.contactId === current?.contactId);

  React.useEffect(() => {
    if (current) markConversationRead(current.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [current?.messages.length, selectedId]);

  const canSend = todayUsage.remaining > 0;

  const submitReply = () => {
    if (!current || !draft.trim()) return;
    const sent = sendReply(current.id, draft.trim());
    if (sent) {
      setDraft("");
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitReply();
    }
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Inbox"
        description="Reply to interested leads. Replies count toward the same 25-message daily cap."
        actions={
          <Badge variant={canSend ? "default" : "danger"}>
            {todayUsage.remaining} of {todayUsage.limit} messages left today
          </Badge>
        }
      />

      <Card className="overflow-hidden p-0">
        <div className="grid h-[calc(100vh-15rem)] min-h-[560px] grid-cols-1 md:grid-cols-[320px_1fr] xl:grid-cols-[320px_1fr_300px]">
          <div
            className={cn(
              "flex min-h-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]",
              mobileChat ? "hidden md:flex" : "flex",
            )}
          >
            <div className="border-b border-[var(--border)] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search conversations…"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-4">
                  <EmptyState icon={MessageSquare} title="No conversations" className="py-10" />
                </div>
              ) : (
                filtered.map(({ conversation, contact }) => {
                  const last = conversation.messages[conversation.messages.length - 1];
                  const active = conversation.id === selectedId;
                  return (
                    <button
                      key={conversation.id}
                      onClick={() => {
                        setSelectedId(conversation.id);
                        setMobileChat(true);
                      }}
                      className={cn(
                        "flex w-full items-start gap-3 border-b border-[var(--border)] px-3 py-3 text-left transition-colors hover:bg-[var(--surface-2)]",
                        active && "bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]",
                      )}
                    >
                      <ContactAvatar name={contact?.businessName ?? contact?.name ?? "Unknown"} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold">
                            {contact?.businessName || contact?.name || "Unknown"}
                          </p>
                          <span className="shrink-0 text-[10px] text-[var(--muted)]">{timeAgo(conversation.updatedAt)}</span>
                        </div>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {last?.direction === "outbound" ? "You: " : ""}
                          {last?.body.split("\n")[0] ?? "No messages"}
                        </p>
                      </div>
                      {conversation.unread > 0 && (
                        <span className="mt-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 text-[10px] font-bold text-[#052e26]">
                          {conversation.unread}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className={cn("chat-bg flex min-h-0 flex-col", mobileChat ? "flex" : "hidden md:flex")}>
            {current && currentContact ? (
              <>
                <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 py-3 backdrop-blur">
                  <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={() => setMobileChat(false)}>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <ContactAvatar name={currentContact.businessName || currentContact.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{currentContact.businessName || currentContact.name}</p>
                    <p className="truncate text-xs text-[var(--muted)]">{currentContact.phone}</p>
                  </div>
                  <StatusBadge status={currentContact.consentStatus} />
                </div>

                <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-4">
                  {current.messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn("flex", message.direction === "outbound" ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                          message.direction === "outbound"
                            ? "rounded-tr-sm bg-[#d9fdd3] text-[#0b1f16]"
                            : "rounded-tl-sm bg-[var(--surface)] text-[var(--text)]",
                        )}
                      >
                        <p className="whitespace-pre-wrap">{message.body}</p>
                        <div
                          className={cn(
                            "mt-1 flex items-center justify-end gap-1 text-[10px]",
                            message.direction === "outbound" ? "text-[#667781]" : "text-[var(--muted)]",
                          )}
                        >
                          <span>{formatDateTime(message.createdAt, data.settings.timezone)}</span>
                          {message.direction === "outbound" && (
                            <span className="flex items-center">
                              {message.status === "read" ? (
                                <CheckCheck className="h-3.5 w-3.5 text-blue-500" />
                              ) : message.status === "delivered" ? (
                                <CheckCheck className="h-3.5 w-3.5" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {!canSend && (
                  <div className="border-t border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-700 dark:text-amber-300">
                    Daily limit reached — replies resume after midnight ({data.settings.timezone}).
                  </div>
                )}
                <div className="flex items-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-3">
                  <Textarea
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder={canSend ? "Type a reply… (Enter to send)" : "Daily limit reached"}
                    className="min-h-[44px] max-h-32 flex-1 resize-none py-2.5"
                    disabled={!canSend}
                  />
                  <Button size="icon" onClick={submitReply} disabled={!canSend || !draft.trim()} aria-label="Send reply">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6">
                <EmptyState
                  icon={InboxIcon}
                  title="Select a conversation"
                  description="Choose a lead on the left to read the thread and reply."
                />
              </div>
            )}
          </div>

          {current && currentContact && (
            <div className="hidden min-h-0 flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] xl:flex">
              <div className="flex flex-col items-center gap-2 border-b border-[var(--border)] p-5 text-center">
                <ContactAvatar name={currentContact.businessName || currentContact.name} size="lg" />
                <div>
                  <p className="font-semibold">{currentContact.businessName || currentContact.name}</p>
                  <p className="text-xs text-[var(--muted)]">{currentContact.name}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-1">
                  <StatusBadge status={currentContact.consentStatus} />
                  {currentContact.category && <Badge variant="neutral">{currentContact.category}</Badge>}
                </div>
              </div>
              <div className="space-y-3 p-4">
                <div className="space-y-1 text-sm">
                  <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Contact details</p>
                  <p className="font-mono text-xs">{currentContact.phone}</p>
                  <p className="text-xs text-[var(--muted)]">{currentContact.email || "No email"}</p>
                  <p className="text-xs text-[var(--muted)]">{currentContact.city || "No city"}</p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Assigned to</p>
                  <Select
                    value={current.assignedTo ?? "Unassigned"}
                    onChange={(event) =>
                      assignConversation(
                        current.id,
                        event.target.value === "Unassigned" ? null : event.target.value,
                      )
                    }
                  >
                    {agents.map((agent) => (
                      <option key={agent} value={agent}>
                        {agent}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Add follow-up</p>
                  <Textarea
                    value={followNote}
                    onChange={(event) => setFollowNote(event.target.value)}
                    placeholder="Call back, send pricing…"
                    className="min-h-[60px] text-xs"
                  />
                  <Input type="date" value={followDate} onChange={(event) => setFollowDate(event.target.value)} />
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      if (!followNote.trim()) {
                        toast.error("Add a note for the follow-up.");
                        return;
                      }
                      addFollowUp({
                        contactId: currentContact.id,
                        note: followNote.trim(),
                        dueDate: new Date(followDate).toISOString(),
                      });
                      setFollowNote("");
                      toast.success("Follow-up added");
                    }}
                  >
                    <CalendarPlus className="h-3.5 w-3.5" /> Add follow-up
                  </Button>
                </div>
                {currentFollowUps.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wider text-[var(--muted)]">Follow-ups</p>
                    {currentFollowUps.map((followUp) => (
                      <div key={followUp.id} className="rounded-lg bg-[var(--surface-2)] p-2">
                        <p className="text-xs">{followUp.note}</p>
                        <p className="mt-0.5 text-[10px] text-[var(--muted)]">
                          {followUp.status} · {formatDateTime(followUp.dueDate, data.settings.timezone)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    optOut(currentContact.id, "Opt-out from inbox");
                    toast.success("Contact added to suppression list");
                  }}
                >
                  <ShieldOff className="h-3.5 w-3.5" /> Opt out contact
                </Button>
                <div className="flex items-center gap-2 rounded-lg bg-[var(--surface-2)] p-2 text-[10px] text-[var(--muted)]">
                  <UserRound className="h-3.5 w-3.5" /> Delivery data reflects the active provider&apos;s
                  capabilities.
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
