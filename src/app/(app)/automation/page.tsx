"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Gauge,
  Lock,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

type Workflow = {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  icon: typeof Waypoints;
  locked?: boolean;
  defaultOn: boolean;
};

const workflows: Workflow[] = [
  {
    id: "quota-guard",
    name: "Daily 25-message quota guard",
    description:
      "Reserves a quota slot atomically before any message is submitted. Blocks sending when the day's cap is reached.",
    trigger: "Before every send",
    action: "Reserve slot · block when full",
    icon: Gauge,
    locked: true,
    defaultOn: true,
  },
  {
    id: "consent-check",
    name: "Consent & suppression check",
    description:
      "Re-checks consent and the suppression list immediately before submission. Opted-out contacts are always skipped.",
    trigger: "Before every send",
    action: "Skip invalid · log reason",
    icon: ShieldCheck,
    locked: true,
    defaultOn: true,
  },
  {
    id: "follow-up-reminder",
    name: "Follow-up reminders",
    description:
      "Creates a reminder when a conversation is marked for follow-up and surfaces it on the dashboard.",
    trigger: "Follow-up created",
    action: "Notify · add to dashboard",
    icon: CalendarClock,
    defaultOn: true,
  },
  {
    id: "reply-alert",
    name: "New reply alert",
    description: "Highlights new inbound replies in the inbox and increments the unread counter.",
    trigger: "Inbound message",
    action: "Mark unread · highlight inbox",
    icon: BellRing,
    defaultOn: true,
  },
];

export default function AutomationPage() {
  const [state, setState] = React.useState<Record<string, boolean>>(
    Object.fromEntries(workflows.map((workflow) => [workflow.id, workflow.defaultOn])),
  );

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Automation Workflows"
        description="Built-in safeguards and optional reminders that run around every campaign."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {workflows.map((workflow) => {
          const Icon = workflow.icon;
          const enabled = workflow.locked ? true : state[workflow.id];
          return (
            <Card key={workflow.id}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-[var(--primary-strong)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <CardTitle className="flex flex-wrap items-center gap-2">
                      {workflow.name}
                      {workflow.locked ? (
                        <Badge variant="neutral">
                          <Lock className="h-2.5 w-2.5" /> Always on
                        </Badge>
                      ) : (
                        <Badge variant={enabled ? "success" : "neutral"}>
                          {enabled ? "Enabled" : "Paused"}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">{workflow.description}</CardDescription>
                  </div>
                </div>
                <Switch
                  checked={enabled}
                  disabled={workflow.locked}
                  onCheckedChange={(checked) => {
                    setState((current) => ({ ...current, [workflow.id]: checked }));
                    toast.success(`${workflow.name} ${checked ? "enabled" : "paused"}`);
                  }}
                  aria-label={`Toggle ${workflow.name}`}
                />
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs">
                  <span className="rounded-full bg-[var(--surface)] px-2 py-1 font-medium">
                    {workflow.trigger}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span className="rounded-full bg-[var(--surface)] px-2 py-1 font-medium">
                    {workflow.action}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="flex items-start gap-3 p-5">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary-strong)]" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">How these workflows are enforced</p>
            <p className="text-[var(--muted)]">
              Quota and consent checks are enforced in the application layer (and in production, by the
              PostgreSQL quota function). Optional reminders are UI automations. No workflow can send a
              message without an approved campaign or an explicit inbox reply.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
