"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Eye,
  Gauge,
  MessageSquareText,
  Pause,
  Play,
  Plus,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { QuotaMeter } from "@/components/quota-meter";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { campaignEligibility, eligibleInGroup } from "@/lib/eligibility";
import { fillTemplate } from "@/lib/template";
import { campaignStats } from "@/lib/analytics";
import { formatDate } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

const tones = ["Professional", "Friendly", "Premium", "Simple", "Conversational"];

export default function CampaignsPage() {
  const { data, todayUsage, createCampaign, updateCampaign, deleteCampaign, startCampaign, pauseCampaign, resumeCampaign, cancelCampaign } = useStore();
  const [wizardOpen, setWizardOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Campaign | null>(null);
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState({ name: "", groupId: "", templateId: "", tone: "Friendly" });
  const [preview, setPreview] = React.useState<Campaign | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Campaign | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      groupId: data.groups[0]?.id ?? "",
      templateId: data.templates[0]?.id ?? "",
      tone: data.settings.defaultTone,
    });
    setStep(0);
    setWizardOpen(true);
  };

  const openEdit = (campaign: Campaign) => {
    setEditing(campaign);
    setForm({
      name: campaign.name,
      groupId: campaign.groupId,
      templateId: campaign.templateId,
      tone: campaign.tone,
    });
    setStep(0);
    setWizardOpen(true);
  };

  const selectedGroup = data.groups.find((group) => group.id === form.groupId);
  const estimated = form.groupId
    ? campaignEligibility(data, form.groupId, editing?.id ?? "new", data.settings.dailyLimit, todayUsage.remaining)
    : null;

  const start = (campaign: Campaign) => {
    const result = startCampaign(campaign.id);
    if (result.sent > 0) {
      toast.success(`${result.sent} message(s) queued`, {
        description: `${result.remaining} messages left in today's quota. Delivery status updates automatically.`,
      });
    }
  };

  const saveCampaign = (startNow: boolean) => {
    if (!form.name.trim()) {
      toast.error("Give the campaign a name.");
      return;
    }
    if (!form.groupId || !form.templateId) {
      toast.error("Select a lead group and a message template.");
      return;
    }
    if (editing) {
      updateCampaign(editing.id, {
        name: form.name.trim(),
        groupId: form.groupId,
        templateId: form.templateId,
        tone: form.tone,
      });
      toast.success("Campaign updated");
      setWizardOpen(false);
      return;
    }
    const campaign = createCampaign({
      name: form.name.trim(),
      groupId: form.groupId,
      templateId: form.templateId,
      tone: form.tone,
    });
    setWizardOpen(false);
    toast.success("Campaign created as a draft");
    if (startNow) {
      start(campaign);
    }
  };

  const sorted = [...data.campaigns].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Campaigns"
        description="Build outreach, preview every message, and send inside a strict 25-message daily cap."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New campaign
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <QuotaMeter compact />
        <Card className="lg:col-span-2">
          <CardContent className="flex h-full flex-col justify-center gap-2 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CalendarClock className="h-4 w-4 text-[var(--primary-strong)]" />
              How the daily cap works
            </div>
            <p className="text-sm text-[var(--muted)]">
              A campaign with more recipients than your remaining quota is scheduled automatically across
              multiple days. You never exceed {data.settings.dailyLimit} sends in a single day, and the cap
              cannot be bypassed by creating another campaign.
            </p>
            <p className="text-xs text-[var(--muted)]">
              The 25-message limit is an application-level safety limit — not a guarantee against WhatsApp
              restrictions. Opted-out contacts are always excluded.
            </p>
          </CardContent>
        </Card>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No campaigns yet"
          description="Create your first campaign: choose a lead group, a template, and preview the messages before sending."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Create campaign
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sorted.map((campaign) => {
            const group = data.groups.find((item) => item.id === campaign.groupId);
            const template = data.templates.find((item) => item.id === campaign.templateId);
            const stats = campaignStats(data, campaign.id);
            const elig = campaignEligibility(
              data,
              campaign.groupId,
              campaign.id,
              data.settings.dailyLimit,
              todayUsage.remaining,
            );
            const todayBatch = Math.min(elig.pending, todayUsage.remaining);
            const progress = elig.eligible ? Math.round((elig.alreadyMessaged / elig.eligible) * 100) : 0;
            const canStart = ["draft", "running", "paused"].includes(campaign.status) && todayBatch > 0 && elig.pending > 0;
            return (
              <Card key={campaign.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        <StatusBadge status={campaign.status} />
                        {campaign.status === "running" && todayBatch === 0 && (
                          <span className="text-[10px] font-medium text-[var(--danger)]">Daily cap reached</span>
                        )}
                      </div>
                      <p className="truncate font-semibold">{campaign.name}</p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {group?.name ?? "Unknown group"} · {template?.name ?? "No template"}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => setPreview(campaign)} aria-label="Preview">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      {campaign.status === "draft" && (
                        <Button variant="ghost" size="icon-sm" onClick={() => openEdit(campaign)} aria-label="Edit">
                          <MessageSquareText className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" onClick={() => setDeleteTarget(campaign)} aria-label="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: "Eligible", value: elig.eligible },
                      { label: "Sent", value: stats.sent },
                      { label: "Delivered", value: stats.delivered },
                      { label: "Failed", value: stats.failed },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl bg-[var(--surface-2)] p-2">
                        <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
                        <p className="text-sm font-bold">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--muted)]">
                        {elig.alreadyMessaged}/{elig.eligible} recipients contacted
                      </span>
                      <span className="font-semibold">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" /> {elig.pending} pending
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Gauge className="h-3 w-3" /> Today: {todayBatch}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3 w-3" /> ~{elig.estimatedDays}d
                    </span>
                    <span className="ml-auto">{formatDate(campaign.createdAt, data.settings.timezone)}</span>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2">
                    {canStart && (
                      <Button size="sm" onClick={() => start(campaign)}>
                        <Play className="h-3.5 w-3.5" />
                        {campaign.status === "running" ? "Continue today" : "Start"} · {todayBatch}
                      </Button>
                    )}
                    {!canStart && campaign.status !== "completed" && elig.pending > 0 && (
                      <Button size="sm" variant="secondary" disabled>
                        <AlertTriangle className="h-3.5 w-3.5" /> Quota reached
                      </Button>
                    )}
                    {campaign.status === "running" && (
                      <Button size="sm" variant="secondary" onClick={() => pauseCampaign(campaign.id)}>
                        <Pause className="h-3.5 w-3.5" /> Pause
                      </Button>
                    )}
                    {campaign.status === "paused" && canStart && (
                      <Button size="sm" variant="secondary" onClick={() => resumeCampaign(campaign.id)}>
                        <Play className="h-3.5 w-3.5" /> Resume
                      </Button>
                    )}
                    {campaign.status === "completed" && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-strong)]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Campaign complete
                      </span>
                    )}
                    {(campaign.status === "running" || campaign.status === "paused") && (
                      <Button size="sm" variant="ghost" onClick={() => cancelCampaign(campaign.id)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Creation / edit wizard */}
      <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit campaign" : "New campaign"}</DialogTitle>
            <DialogDescription>
              {step === 0
                ? "Name the campaign and choose the audience and template."
                : "Review eligibility and today's send plan before saving."}
            </DialogDescription>
          </DialogHeader>

          {step === 0 ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="campaign-name">Campaign name</Label>
                <Input
                  id="campaign-name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Website Redesign — Indore"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="campaign-group">Lead group</Label>
                  <Select
                    id="campaign-group"
                    value={form.groupId}
                    onChange={(event) => setForm({ ...form, groupId: event.target.value })}
                  >
                    <option value="">Select a group</option>
                    {data.groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="campaign-template">Message template</Label>
                  <Select
                    id="campaign-template"
                    value={form.templateId}
                    onChange={(event) => setForm({ ...form, templateId: event.target.value })}
                  >
                    <option value="">Select a template</option>
                    {data.templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="campaign-tone">Tone</Label>
                  <Select
                    id="campaign-tone"
                    value={form.tone}
                    onChange={(event) => setForm({ ...form, tone: event.target.value })}
                  >
                    {tones.map((tone) => (
                      <option key={tone} value={tone}>
                        {tone}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              {form.groupId && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs text-[var(--muted)]">
                  {selectedGroup?.description || "Contacts in this group will be checked for consent and suppression."}
                </div>
              )}
              <DialogFooter>
                <Button variant="secondary" onClick={() => setWizardOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setStep(1)} disabled={!form.name.trim() || !form.groupId || !form.templateId}>
                  Review campaign
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Total contacts", value: estimated?.total ?? 0 },
                  { label: "Eligible", value: estimated?.eligible ?? 0, tone: "text-[var(--primary-strong)]" },
                  { label: "Pending", value: estimated?.pending ?? 0 },
                  { label: "No consent", value: estimated?.withoutConsent ?? 0, tone: "text-amber-600 dark:text-amber-400" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
                    <p className={`text-xl font-bold ${item.tone ?? ""}`}>{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-xl border border-[var(--border)] p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Daily quota remaining</span>
                  <span className="font-semibold">{todayUsage.remaining} / {todayUsage.limit}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Messages planned today</span>
                  <span className="font-semibold text-[var(--primary-strong)]">
                    {Math.min(estimated?.pending ?? 0, todayUsage.remaining)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Estimated days to finish</span>
                  <span className="font-semibold">{estimated?.estimatedDays ?? 0}</span>
                </div>
                {estimated && estimated.optedOut > 0 && (
                  <p className="text-xs text-[var(--muted)]">
                    {estimated.optedOut} contact(s) are opted out and will be skipped automatically.
                  </p>
                )}
              </div>

              {form.templateId && (
                <div className="space-y-1.5">
                  <Label>Template preview</Label>
                  <Textarea
                    readOnly
                    className="min-h-[120px] font-mono text-xs"
                    value={data.templates.find((template) => template.id === form.templateId)?.body ?? ""}
                  />
                </div>
              )}

              <DialogFooter>
                <Button variant="secondary" onClick={() => setStep(0)}>
                  Back
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setForm({ ...form, groupId: form.groupId });
                    saveCampaign(false);
                  }}
                >
                  Save as draft
                </Button>
                <Button onClick={() => saveCampaign(true)} disabled={(estimated?.pending ?? 0) === 0 || todayUsage.remaining === 0}>
                  {editing ? "Save changes" : "Create & send today"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Preview dialog */}
      <Dialog open={Boolean(preview)} onOpenChange={(value) => !value && setPreview(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>
              Preview up to 5 pending messages. All {data.settings.dailyLimit}/day limits apply.
            </DialogDescription>
          </DialogHeader>
          {preview && <CampaignPreview campaign={preview} onStart={() => { start(preview); setPreview(null); }} />}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name ?? ""}"?`}
        description="This permanently removes the campaign and its message history. Draft campaigns are safe to delete."
        confirmLabel="Delete campaign"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            deleteCampaign(deleteTarget.id);
            toast.success("Campaign deleted");
          }
        }}
      />
    </div>
  );
}

function CampaignPreview({ campaign, onStart }: { campaign: Campaign; onStart: () => void }) {
  const { data, todayUsage } = useStore();
  const template = data.templates.find((item) => item.id === campaign.templateId);
  const eligible = eligibleInGroup(data, campaign.groupId);
  const messaged = new Set(
    data.messages.filter((message) => message.campaignId === campaign.id).map((message) => message.contactId),
  );
  const pending = eligible.filter((contact) => !messaged.has(contact.id));
  const batch = Math.min(pending.length, todayUsage.remaining);
  const stats = campaignStats(data, campaign.id);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Eligible", value: eligible.length },
          { label: "Pending", value: pending.length },
          { label: "Sent", value: stats.sent },
          { label: "Failed", value: stats.failed },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-[var(--surface-2)] p-2.5 text-center">
            <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
            <p className="text-lg font-bold">{item.value}</p>
          </div>
        ))}
      </div>

      {template ? (
        <div className="space-y-3">
          {pending.slice(0, 5).map((contact) => (
            <div key={contact.id} className="chat-bg rounded-xl border border-[var(--border)] p-3">
              <p className="mb-1.5 text-[11px] font-semibold text-[var(--muted)]">
                {contact.businessName || contact.name} · {contact.phone}
              </p>
              <div className="ml-auto max-w-[94%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-sm text-[#0b1f16]">
                <p className="whitespace-pre-wrap">{fillTemplate(template.body, contact)}</p>
              </div>
            </div>
          ))}
          {pending.length === 0 && (
            <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
              All eligible recipients have been messaged.
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-600 dark:text-amber-400">
          No template selected. Edit this draft to choose one.
        </p>
      )}

      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm">
        <span className="text-[var(--muted)]">Today&apos;s batch</span>
        <span className="font-semibold">
          {batch} message(s) · {todayUsage.remaining} left of {todayUsage.limit}
        </span>
      </div>

      <DialogFooter>
        <Button
          onClick={onStart}
          disabled={batch === 0 || pending.length === 0}
          className="w-full sm:w-auto"
        >
          <Play className="h-4 w-4" /> Send today&apos;s batch ({batch})
        </Button>
      </DialogFooter>
      <p className="text-center text-[11px] text-[var(--muted)]">
        Consent is re-checked immediately before each send. Opted-out contacts are excluded.
      </p>
    </div>
  );
}
