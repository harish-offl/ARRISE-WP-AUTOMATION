"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Copy, Loader2, Save, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import type { Contact } from "@/lib/types";

const tones = ["Professional", "Friendly", "Premium", "Simple", "Conversational"];

export function AiStudio({ contact }: { contact?: Contact | null }) {
  const { data, addTemplate } = useStore();
  const [form, setForm] = React.useState({
    businessName: contact?.businessName ?? "",
    contactName: contact?.name ?? "",
    businessCategory: contact?.category ?? "",
    city: contact?.city ?? "",
    websiteStatus: contact?.websiteStatus ?? "unknown",
    servicesOffered: "Website development, redesign, e-commerce, inventory and customer management",
    tone: data.settings.defaultTone,
    length: data.settings.defaultLength,
  });
  const [message, setMessage] = React.useState("");
  const [templateName, setTemplateName] = React.useState("");
  const [source, setSource] = React.useState<"openai" | "demo" | null>(null);
  const [warning, setWarning] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const generate = async () => {
    setLoading(true);
    setWarning(null);
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          companyName: data.settings.businessName,
          variant: Math.floor(Math.random() * 3),
        }),
      });
      const payload = (await response.json()) as {
        message?: string;
        source?: "openai" | "demo";
        warning?: string;
        error?: string;
      };
      if (!response.ok || !payload.message) {
        toast.error(payload.error ?? "Could not generate a message.");
        return;
      }
      setMessage(payload.message);
      setSource(payload.source ?? "demo");
      setWarning(payload.warning ?? null);
      if (!templateName) {
        setTemplateName(`AI — ${form.businessName || form.businessCategory || "Outreach"}`);
      }
      toast.success(
        payload.source === "openai" ? "Message generated with OpenAI" : "Message generated (demo fallback)",
      );
    } catch {
      toast.error("Network error while generating the message.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Clipboard is not available.");
    }
  };

  const saveTemplate = () => {
    if (!message.trim()) {
      toast.error("Generate or write a message first.");
      return;
    }
    addTemplate({
      name: templateName.trim() || "AI-generated template",
      category: "AI Generated",
      body: message,
    });
    toast.success("Saved as a message template");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-[var(--primary-strong)]" /> AI message generator
          </CardTitle>
          <CardDescription>
            Personalise outreach using real lead data. Generated text is never sent automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ai-business">Business name</Label>
              <Input id="ai-business" value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Shree Vijay Textiles" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-contact">Contact name</Label>
              <Input id="ai-contact" value={form.contactName} onChange={(e) => update("contactName", e.target.value)} placeholder="Rohan Sharma" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-category">Business category</Label>
              <Input id="ai-category" value={form.businessCategory} onChange={(e) => update("businessCategory", e.target.value)} placeholder="Retail" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-city">City</Label>
              <Input id="ai-city" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="Indore" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-website">Website status</Label>
              <Select id="ai-website" value={form.websiteStatus} onChange={(e) => update("websiteStatus", e.target.value)}>
                <option value="none">No website</option>
                <option value="outdated">Outdated</option>
                <option value="active">Active</option>
                <option value="unknown">Unknown</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-tone">Tone</Label>
              <Select id="ai-tone" value={form.tone} onChange={(e) => update("tone", e.target.value)}>
                {tones.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-length">Length</Label>
              <Select id="ai-length" value={form.length} onChange={(e) => update("length", e.target.value)}>
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="long">Long</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ai-services">Services offered</Label>
            <Textarea
              id="ai-services"
              value={form.servicesOffered}
              onChange={(e) => update("servicesOffered", e.target.value)}
              className="min-h-[70px]"
            />
          </div>
          <Button onClick={generate} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Generating…" : message ? "Regenerate message" : "Generate message"}
          </Button>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="flex-row items-start justify-between">
          <div>
            <CardTitle>Preview & edit</CardTitle>
            <CardDescription>
              Review carefully before adding to a campaign.
            </CardDescription>
          </div>
          {source && (
            <Badge variant={source === "openai" ? "success" : "warning"}>
              {source === "openai" ? "OpenAI" : "Demo fallback"}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          {message ? (
            <>
              <div className="chat-bg rounded-2xl border border-[var(--border)] p-3">
                <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-sm text-[#0b1f16] shadow-sm">
                  <p className="whitespace-pre-wrap">{message}</p>
                  <p className="mt-1 text-right text-[10px] text-[#667781]">now ✓✓</p>
                </div>
              </div>
              <Textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="min-h-[150px] flex-1 font-mono text-xs"
              />
              {warning && <p className="text-xs text-amber-600 dark:text-amber-400">{warning}</p>}
              <div className="space-y-1.5">
                <Label htmlFor="ai-template-name">Template name</Label>
                <Input
                  id="ai-template-name"
                  value={templateName}
                  onChange={(event) => setTemplateName(event.target.value)}
                  placeholder="AI — Outreach"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={copy}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="secondary" size="sm" onClick={generate} disabled={loading}>
                  <Sparkles className="h-3.5 w-3.5" /> Regenerate
                </Button>
                <Button size="sm" onClick={saveTemplate} className="ml-auto">
                  <Save className="h-3.5 w-3.5" /> Save as template
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] p-8 text-center">
              <Sparkles className="h-8 w-8 text-[var(--primary)]" />
              <p className="text-sm font-medium">Your generated message appears here</p>
              <p className="text-xs text-[var(--muted)]">
                Fill in the lead details and press Generate. You can edit the result before saving.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
