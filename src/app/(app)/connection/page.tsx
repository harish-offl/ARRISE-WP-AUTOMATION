"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Cloud,
  ExternalLink,
  FlaskConical,
  Info,
  KeyRound,
  Loader2,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import type { ProviderKind } from "@/lib/types";

type ConfigState = {
  cloudApiConfigured: boolean;
  webhookConfigured: boolean;
  openAiConfigured: boolean;
  supabaseConfigured: boolean;
  apiVersion: string;
};

const capabilityRows = [
  { label: "Send messages", demo: "Simulated", cloud: "Supported", personal: "Not supported" },
  { label: "Delivery / read status", demo: "Simulated", cloud: "Webhook", personal: "Unavailable" },
  { label: "Inbound replies", demo: "Seeded only", cloud: "Webhook", personal: "Unavailable" },
  { label: "Template messages", demo: "Local", cloud: "WABA approved", personal: "N/A" },
  { label: "Phone number", demo: "Sandbox", cloud: "Business number", personal: "Personal" },
];

export default function ConnectionPage() {
  const { data, updateConnection, updateSettings } = useStore();
  const [config, setConfig] = React.useState<ConfigState | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [checking, setChecking] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const response = await fetch("/api/connection", { cache: "no-store" });
      const payload = (await response.json()) as ConfigState;
      setConfig(payload);
    } catch {
      setConfig(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const check = async () => {
    setChecking(true);
    await load();
    updateConnection({ lastCheckedAt: new Date().toISOString() });
    setChecking(false);
    toast.success("Connection status refreshed");
  };

  const selectProvider = (provider: ProviderKind) => {
    if (provider === "demo") {
      updateConnection({
        provider: "demo",
        status: "connected",
        displayName: "Demo Provider (safe sandbox)",
        phoneNumber: "—",
        capabilities: { send: true, deliveryStatus: true, inboundReplies: false, templates: true },
      });
      updateSettings({ provider: "demo" });
      toast.success("Demo provider active", {
        description: "Messages are simulated locally and never sent to real phone numbers.",
      });
      return;
    }
    if (provider === "cloud_api") {
      if (!config?.cloudApiConfigured) {
        updateConnection({ provider: "cloud_api", status: "action_required" });
        updateSettings({ provider: "cloud_api" });
        toast.error("Cloud API is not configured", {
          description: "Add WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN to enable it.",
        });
        return;
      }
      updateConnection({
        provider: "cloud_api",
        status: "connected",
        displayName: "WhatsApp Business Cloud API",
        phoneNumber: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY_PHONE ?? "Business number",
        capabilities: { send: true, deliveryStatus: true, inboundReplies: true, templates: true },
      });
      updateSettings({ provider: "cloud_api" });
      toast.success("Cloud API provider selected");
      return;
    }
    updateConnection({ provider: "personal", status: "action_required" });
    updateSettings({ provider: "personal" });
    toast.info("Personal WhatsApp is not supported", {
      description: "Use the official Cloud API or the demo provider. See the note below.",
    });
  };

  const connection = data.connection;

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="WhatsApp Connection"
        description="Choose how messages are delivered. The app is provider-agnostic and never uses unofficial session manipulation."
        actions={
          <Button variant="secondary" onClick={check} disabled={checking}>
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Re-check
          </Button>
        }
      />

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
              Important: personal WhatsApp numbers cannot use the Cloud API
            </p>
            <p className="text-sm text-amber-700/80 dark:text-amber-300/80">
              The official WhatsApp Business Cloud API requires a WhatsApp Business Platform account and a
              registered business phone number. It does not connect to a standard personal WhatsApp account.
              Arrise Digital will not use unauthorised session tricks, anti-ban evasion, or unofficial
              libraries that violate WhatsApp&apos;s terms.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]">
              {connection.provider === "demo" ? (
                <FlaskConical className="h-6 w-6" />
              ) : connection.provider === "cloud_api" ? (
                <Cloud className="h-6 w-6" />
              ) : (
                <Smartphone className="h-6 w-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold">{connection.displayName}</p>
                <Badge
                  variant={
                    connection.status === "connected"
                      ? "success"
                      : connection.status === "action_required"
                        ? "danger"
                        : "neutral"
                  }
                >
                  {connection.status === "connected"
                    ? "Connected"
                    : connection.status === "action_required"
                      ? "Action required"
                      : "Disconnected"}
                </Badge>
              </div>
              <p className="text-sm text-[var(--muted)]">
                {connection.phoneNumber} · Last checked{" "}
                {formatDateTime(connection.lastCheckedAt, data.settings.timezone)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(connection.capabilities).map(([key, enabled]) => (
              <span
                key={key}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium ${
                  enabled
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-[var(--surface-2)] text-[var(--muted)]"
                }`}
              >
                {enabled ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                {key.replace(/([A-Z])/g, " $1").toLowerCase()}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-[var(--primary)]/40">
          <CardHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]">
              <FlaskConical className="h-5 w-5" />
            </div>
            <CardTitle>Demo provider</CardTitle>
            <CardDescription>Safe, local simulation — no real messages leave your browser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-1.5 text-sm text-[var(--muted)]">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--primary-strong)]" /> Full quota, campaign and analytics flow</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--primary-strong)]" /> Simulated delivery & read receipts</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--primary-strong)]" /> Never contacts real phone numbers</li>
            </ul>
            <Button className="w-full" onClick={() => selectProvider("demo")} disabled={connection.provider === "demo"}>
              {connection.provider === "demo" ? "Currently active" : "Use demo provider"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400">
              <Cloud className="h-5 w-5" />
            </div>
            <CardTitle>WhatsApp Cloud API (official)</CardTitle>
            <CardDescription>Meta WhatsApp Business Platform with a registered business number.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted)]">Server configuration</span>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[var(--muted)]" />
              ) : config?.cloudApiConfigured ? (
                <Badge variant="success">Configured</Badge>
              ) : (
                <Badge variant="warning">Missing keys</Badge>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted)]">Webhook verify token</span>
              {config?.webhookConfigured ? <Badge variant="success">Set</Badge> : <Badge variant="warning">Not set</Badge>}
            </div>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => selectProvider("cloud_api")}
              disabled={!config?.cloudApiConfigured}
            >
              {config?.cloudApiConfigured ? "Use Cloud API" : "Add env keys to enable"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/12 text-red-600 dark:text-red-400">
              <Smartphone className="h-5 w-5" />
            </div>
            <CardTitle>Personal WhatsApp account</CardTitle>
            <CardDescription>Not available through a supported, permitted integration.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-[var(--muted)]">
              There is no official API to send from a personal WhatsApp account. Third-party libraries that
              automate personal sessions are unofficial, fragile, and can result in a ban. This app does not
              use them.
            </p>
            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                toast.info("Personal WhatsApp is not supported", {
                  description: "Use the official Cloud API (business number) or keep the demo provider.",
                })
              }
            >
              <Info className="h-4 w-4" /> Why not?
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Provider capability comparison</CardTitle>
          <CardDescription>What the application can honestly track for each provider.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-5 py-3">Capability</th>
                  <th className="px-3 py-3">Demo</th>
                  <th className="px-3 py-3">Cloud API</th>
                  <th className="px-3 py-3">Personal</th>
                </tr>
              </thead>
              <tbody>
                {capabilityRows.map((row) => (
                  <tr key={row.label} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-5 py-3 font-medium">{row.label}</td>
                    <td className="px-3 py-3 text-[var(--muted)]">{row.demo}</td>
                    <td className="px-3 py-3 text-[var(--muted)]">{row.cloud}</td>
                    <td className="px-3 py-3 text-[var(--muted)]">{row.personal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--primary-strong)]" /> Cloud API setup checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2 text-sm text-[var(--muted)]">
              {[
                "Create a Meta app and add the WhatsApp product.",
                "Create or connect a WhatsApp Business Account (WABA).",
                "Register a business phone number (not a personal number in use on the app).",
                "Generate a permanent System User access token.",
                "Add the phone number ID and token as server environment variables.",
                "Configure the webhook URL and verify token for delivery status and replies.",
                "Submit message templates for approval before proactive outreach.",
                "Respect Meta's messaging policy and user consent requirements.",
              ].map((item, index) => (
                <li key={item} className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[10px] font-bold">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" asChild>
                <a href="https://developers.facebook.com/docs/whatsapp/cloud-api/" target="_blank" rel="noreferrer">
                  Cloud API docs <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <a href="https://whatsappbusiness.com/policy/" target="_blank" rel="noreferrer">
                  Messaging policy <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-[var(--primary-strong)]" /> Environment status
            </CardTitle>
            <CardDescription>Secrets are read on the server only and never exposed to the browser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Supabase", value: config?.supabaseConfigured, hint: "Database & auth" },
              { label: "OpenAI", value: config?.openAiConfigured, hint: "AI message generation" },
              { label: "WhatsApp Cloud API", value: config?.cloudApiConfigured, hint: "Official sending" },
              { label: "Webhook verify token", value: config?.webhookConfigured, hint: "Status & replies" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-[var(--muted)]">{item.hint}</p>
                </div>
                {item.value ? <Badge variant="success">Ready</Badge> : <Badge variant="neutral">Demo mode</Badge>}
              </div>
            ))}
            <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              API version {config?.apiVersion ?? "v21.0"}. Without keys, all features continue to work in demo
              mode with simulated delivery.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
