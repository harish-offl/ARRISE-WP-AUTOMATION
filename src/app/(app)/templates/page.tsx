"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Copy,
  LayoutTemplate,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { AiStudio } from "@/components/ai-studio";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Badge } from "@/components/ui/badge";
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
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { TEMPLATE_VARIABLES, fillTemplate } from "@/lib/template";
import { formatDate } from "@/lib/utils";
import type { MessageTemplate } from "@/lib/types";

const emptyForm = { name: "", category: "Website Development", body: "" };
const categories = [
  "Website Development",
  "Website Redesign",
  "E-commerce",
  "Inventory Management",
  "Customer Management",
  "Follow-up",
  "AI Generated",
];

export default function TemplatesPage() {
  const { data, addTemplate, updateTemplate, deleteTemplate, duplicateTemplate } = useStore();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<MessageTemplate | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [preview, setPreview] = React.useState<MessageTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<MessageTemplate | null>(null);
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);

  const filtered = data.templates.filter((template) => {
    const matchesQuery = `${template.name} ${template.body}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "all" || template.category === category;
    return matchesQuery && matchesCategory;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setEditorOpen(true);
  };

  const openEdit = (template: MessageTemplate) => {
    setEditing(template);
    setForm({ name: template.name, category: template.category, body: template.body });
    setEditorOpen(true);
  };

  const insertVariable = (token: string) => {
    const element = bodyRef.current;
    if (!element) {
      setForm((current) => ({ ...current, body: current.body + token }));
      return;
    }
    const start = element.selectionStart ?? form.body.length;
    const end = element.selectionEnd ?? form.body.length;
    const next = `${form.body.slice(0, start)}${token}${form.body.slice(end)}`;
    setForm((current) => ({ ...current, body: next }));
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.body.trim()) {
      toast.error("Template name and message body are required.");
      return;
    }
    if (editing) {
      updateTemplate(editing.id, {
        name: form.name.trim(),
        category: form.category,
        body: form.body,
      });
      toast.success("Template updated");
    } else {
      addTemplate({ name: form.name.trim(), category: form.category, body: form.body });
      toast.success("Template created");
    }
    setEditorOpen(false);
  };

  const sampleContact = data.contacts[0];

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Message Templates"
        description="Reusable, personalised messages for Arrise Digital outreach. Variables are filled from each lead."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New template
          </Button>
        }
      />

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">
            <LayoutTemplate className="h-3.5 w-3.5" /> Templates
          </TabsTrigger>
          <TabsTrigger value="ai">
            <Wand2 className="h-3.5 w-3.5" /> AI Studio
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search templates…"
                className="pl-9"
              />
            </div>
            <Select value={category} onChange={(event) => setCategory(event.target.value)} className="sm:w-56">
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              title="No templates found"
              description="Create a template or use AI Studio to draft one from real lead data."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4" /> New template
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((template) => (
                <Card key={template.id} className="flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
                  <CardContent className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold leading-tight">{template.name}</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Updated {formatDate(template.updatedAt, data.settings.timezone)}
                        </p>
                      </div>
                      <Badge variant="neutral">{template.category}</Badge>
                    </div>
                    <p className="line-clamp-4 whitespace-pre-wrap rounded-xl bg-[var(--surface-2)] p-3 text-xs text-[var(--text-soft)]">
                      {template.body}
                    </p>
                    <div className="mt-auto flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setPreview(template)}>
                        Preview
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(template)} aria-label="Edit template">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          duplicateTemplate(template.id);
                          toast.success("Template duplicated");
                        }}
                        aria-label="Duplicate template"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="ml-auto"
                        onClick={() => setDeleteTarget(template)}
                        aria-label="Delete template"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ai">
          <AiStudio />
        </TabsContent>
      </Tabs>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit template" : "New message template"}</DialogTitle>
            <DialogDescription>
              Use variables like {"{{business_name}}"} — they are replaced with each contact&apos;s data.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="template-name">Template name</Label>
                <Input
                  id="template-name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Website Development — Intro"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="template-category">Category</Label>
                <Select
                  id="template-category"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="template-body">Message body</Label>
              <Textarea
                id="template-body"
                ref={bodyRef}
                value={form.body}
                onChange={(event) => setForm({ ...form, body: event.target.value })}
                placeholder="Hi {{business_name}}…"
                className="min-h-[220px] font-mono text-xs"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TEMPLATE_VARIABLES.map((variable) => (
                  <button
                    key={variable.token}
                    type="button"
                    onClick={() => insertVariable(variable.token)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary-strong)]"
                  >
                    + {variable.label}
                  </button>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setEditorOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save changes" : "Create template"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(preview)} onOpenChange={(value) => !value && setPreview(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>
              Preview with sample lead data {sampleContact ? `(${sampleContact.businessName})` : ""}.
            </DialogDescription>
          </DialogHeader>
          <div className="chat-bg rounded-2xl border border-[var(--border)] p-3">
            <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-sm text-[#0b1f16] shadow-sm">
              <p className="whitespace-pre-wrap">
                {sampleContact && preview ? fillTemplate(preview.body, sampleContact) : preview?.body}
              </p>
              <p className="mt-1 text-right text-[10px] text-[#667781]">now ✓✓</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Close
            </Button>
            {preview && (
              <Button
                onClick={() => {
                  openEdit(preview);
                  setPreview(null);
                }}
              >
                <Pencil className="h-4 w-4" /> Edit template
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name ?? ""}"?`}
        description="Campaigns using this template will need a new template before they can send."
        confirmLabel="Delete template"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            deleteTemplate(deleteTarget.id);
            toast.success("Template deleted");
          }
        }}
      />

      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
        <Sparkles className="h-3.5 w-3.5 text-[var(--primary-strong)]" />
        Tip: open{" "}
        <Link href="/campaigns" className="font-medium text-[var(--primary-strong)] hover:underline">
          Campaigns
        </Link>{" "}
        to send a template within today&apos;s 25-message cap.
      </div>
    </div>
  );
}
