"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Building2,
  Cloud,
  Gauge,
  Moon,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Wifi,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { useTheme } from "@/components/theme-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/store";

const timezones = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
  "UTC",
];
const tones = ["Professional", "Friendly", "Premium", "Simple", "Conversational"];

export default function SettingsPage() {
  const { data, updateSettings, resetDemo } = useStore();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = React.useState(data.settings);
  const [resetOpen, setResetOpen] = React.useState(false);

  React.useEffect(() => setForm(data.settings), [data.settings]);

  const save = () => {
    updateSettings({
      ...form,
      dailyLimit: Math.max(1, Math.min(25, Number(form.dailyLimit) || 25)),
      businessName: form.businessName.trim() || "Arrise Digital",
      senderName: form.senderName.trim() || "Arrise Digital",
    });
    toast.success("Settings saved");
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Settings"
        description="Workspace, WhatsApp provider, AI defaults, campaign safeguards, and appearance."
        actions={
          <Button onClick={save}>
            <Save className="h-4 w-4" /> Save changes
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--primary-strong)]" /> General
            </CardTitle>
            <CardDescription>Shown across the dashboard and in message sign-offs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="business-name">Business name</Label>
              <Input
                id="business-name"
                value={form.businessName}
                onChange={(event) => setForm({ ...form, businessName: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sender-name">Sender name</Label>
              <Input
                id="sender-name"
                value={form.senderName}
                onChange={(event) => setForm({ ...form, senderName: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timezone">Timezone (quota reset)</Label>
              <Select
                id="timezone"
                value={form.timezone}
                onChange={(event) => setForm({ ...form, timezone: event.target.value })}
              >
                {timezones.map((timezone) => (
                  <option key={timezone} value={timezone}>
                    {timezone}
                  </option>
                ))}
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-[var(--primary-strong)]" /> WhatsApp provider
            </CardTitle>
            <CardDescription>Sending is always limited to 25 messages per day.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[var(--muted)]" />
                <div>
                  <p className="text-sm font-medium">Active provider</p>
                  <p className="text-xs text-[var(--muted)]">{data.connection.displayName}</p>
                </div>
              </div>
              <Badge variant={data.connection.status === "connected" ? "success" : "warning"}>
                {data.connection.status}
              </Badge>
            </div>
            <p className="text-sm text-[var(--muted)]">
              The official WhatsApp Business Cloud API does not connect to a personal WhatsApp account.
              Configure the provider and webhook on the connection page.
            </p>
            <Button variant="secondary" className="w-full" asChild>
              <Link href="/connection">
                <Wifi className="h-4 w-4" /> Manage connection
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--primary-strong)]" /> AI message generation
            </CardTitle>
            <CardDescription>Defaults for the AI studio and generated outreach.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="ai-model">Model</Label>
              <Input
                id="ai-model"
                value={form.aiModel}
                onChange={(event) => setForm({ ...form, aiModel: event.target.value })}
                placeholder="gpt-4o-mini"
              />
              <p className="text-xs text-[var(--muted)]">
                The API key stays on the server. Without a key, a safe template fallback is used.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ai-tone">Default tone</Label>
                <Select
                  id="ai-tone"
                  value={form.defaultTone}
                  onChange={(event) => setForm({ ...form, defaultTone: event.target.value })}
                >
                  {tones.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ai-length">Length</Label>
                <Select
                  id="ai-length"
                  value={form.defaultLength}
                  onChange={(event) =>
                    setForm({ ...form, defaultLength: event.target.value as typeof form.defaultLength })
                  }
                >
                  <option value="short">Short</option>
                  <option value="medium">Medium</option>
                  <option value="long">Long</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-[var(--primary-strong)]" /> Campaign safeguards
            </CardTitle>
            <CardDescription>Hard application-level limits.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="daily-limit">Daily message limit (max 25)</Label>
              <Input
                id="daily-limit"
                type="number"
                min={1}
                max={25}
                value={form.dailyLimit}
                onChange={(event) =>
                  setForm({ ...form, dailyLimit: Math.max(1, Math.min(25, Number(event.target.value) || 25)) })
                }
              />
              <p className="text-xs text-[var(--muted)]">
                Enforced on the server and in the database quota function. Cannot be bypassed by creating
                another campaign.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">Require campaign approval</p>
                <p className="text-xs text-[var(--muted)]">AI never sends without explicit approval.</p>
              </div>
              <Switch
                checked={form.approvalRequired}
                onCheckedChange={(checked) => setForm({ ...form, approvalRequired: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Switch between light and dark themes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  theme === "light" ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]" : "border-[var(--border)]"
                }`}
              >
                <Sun className="h-4 w-4" /> Light
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  theme === "dark" ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]" : "border-[var(--border)]"
                }`}
              >
                <Moon className="h-4 w-4" /> Dark
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-500/30">
          <CardHeader>
            <CardTitle className="text-[var(--danger)]">Danger zone</CardTitle>
            <CardDescription>
              Reset the demo workspace back to seeded sample data. This clears local demo changes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" /> Reset demo workspace
            </Button>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset demo workspace?"
        description="All contacts, campaigns, templates, and logs you created in this browser will be replaced with the original demo seed data."
        confirmLabel="Reset workspace"
        destructive
        onConfirm={resetDemo}
      />
    </div>
  );
}
