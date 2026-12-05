"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { normalizePhone } from "@/lib/phone";
import { uid } from "@/lib/utils";
import type { Contact } from "@/lib/types";

type FormState = {
  name: string;
  businessName: string;
  phone: string;
  email: string;
  city: string;
  category: string;
  websiteStatus: Contact["websiteStatus"];
  websiteUrl: string;
  source: string;
  notes: string;
  consentStatus: Contact["consentStatus"];
  tags: string;
  groupIds: string[];
};

const empty: FormState = {
  name: "",
  businessName: "",
  phone: "",
  email: "",
  city: "",
  category: "",
  websiteStatus: "unknown",
  websiteUrl: "",
  source: "Manual entry",
  notes: "",
  consentStatus: "unknown",
  tags: "",
  groupIds: [],
};

export function ContactFormDialog({
  open,
  onOpenChange,
  contact,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact?: Contact | null;
}) {
  const { data, addContacts, updateContact } = useStore();
  const [form, setForm] = React.useState<FormState>(empty);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (contact) {
      setForm({
        name: contact.name,
        businessName: contact.businessName,
        phone: contact.phone,
        email: contact.email,
        city: contact.city,
        category: contact.category,
        websiteStatus: contact.websiteStatus,
        websiteUrl: contact.websiteUrl,
        source: contact.source,
        notes: contact.notes,
        consentStatus: contact.consentStatus,
        tags: contact.tags.join(", "),
        groupIds: contact.groupIds,
      });
    } else {
      setForm(empty);
    }
    setError(null);
  }, [open, contact]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const toggleGroup = (groupId: string) =>
    setForm((current) => ({
      ...current,
      groupIds: current.groupIds.includes(groupId)
        ? current.groupIds.filter((id) => id !== groupId)
        : [...current.groupIds, groupId],
    }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const phone = normalizePhone(form.phone);
    if (!form.name.trim()) {
      setError("Please enter a contact name.");
      return;
    }
    if (!phone.valid) {
      setError(`Enter a valid phone number. ${phone.reason ?? ""}`.trim());
      return;
    }
    const base = {
      name: form.name.trim(),
      businessName: form.businessName.trim(),
      phone: phone.normalized,
      email: form.email.trim(),
      city: form.city.trim(),
      category: form.category.trim(),
      websiteStatus: form.websiteStatus,
      websiteUrl: form.websiteUrl.trim(),
      source: form.source.trim(),
      notes: form.notes.trim(),
      consentStatus: form.consentStatus,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      groupIds: form.groupIds,
    };
    if (contact) {
      updateContact(contact.id, base);
      toast.success("Contact updated");
    } else {
      const result = addContacts([
        {
          ...base,
          id: uid("ct"),
          consentDate: form.consentStatus === "granted" ? new Date().toISOString() : null,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (result.added === 0) {
        setError("A contact with this phone number already exists.");
        return;
      }
      toast.success("Contact added");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contact ? "Edit contact" : "Add contact"}</DialogTitle>
          <DialogDescription>
            Only contacts with recorded consent should be included in campaigns.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Contact name</Label>
              <Input id="contact-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Rohan Sharma" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="business-name">Business name</Label>
              <Input id="business-name" value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Shree Vijay Textiles" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone number</Label>
              <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="hello@business.in" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="Indore" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Business category</Label>
              <Input id="category" value={form.category} onChange={(e) => update("category", e.target.value)} placeholder="Retail" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website-status">Website status</Label>
              <Select id="website-status" value={form.websiteStatus} onChange={(e) => update("websiteStatus", e.target.value as Contact["websiteStatus"])}>
                <option value="none">No website</option>
                <option value="outdated">Outdated website</option>
                <option value="active">Active website</option>
                <option value="unknown">Unknown</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website-url">Website URL</Label>
              <Input id="website-url" value={form.websiteUrl} onChange={(e) => update("websiteUrl", e.target.value)} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="source">Lead source</Label>
              <Input id="source" value={form.source} onChange={(e) => update("source", e.target.value)} placeholder="Excel import" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="consent">Consent status</Label>
              <Select id="consent" value={form.consentStatus} onChange={(e) => update("consentStatus", e.target.value as Contact["consentStatus"])}>
                <option value="granted">Consent granted</option>
                <option value="unknown">No consent recorded</option>
                <option value="denied">Opted out / denied</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input id="tags" value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="no-website, indore" />
          </div>

          <div className="space-y-1.5">
            <Label>Lead groups</Label>
            <div className="flex flex-wrap gap-2">
              {data.groups.map((group) => {
                const selected = form.groupIds.includes(group.id);
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]"
                        : "border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    {group.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Context about this lead…" />
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-[var(--danger)]">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{contact ? "Save changes" : "Add contact"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
