"use client";

import * as React from "react";
import { toast } from "sonner";
import { CalendarClock, Check, Plus, Trash2, Undo2 } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { ContactAvatar } from "@/components/contact-avatar";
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
import { cn, formatDate } from "@/lib/utils";

export default function FollowUpsPage() {
  const { data, addFollowUp, toggleFollowUp, deleteFollowUp } = useStore();
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    contactId: "",
    note: "",
    dueDate: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  });

  const openItems = data.followUps.filter((item) => item.status === "open");
  const doneItems = data.followUps.filter((item) => item.status === "done");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.contactId || !form.note.trim()) {
      toast.error("Choose a contact and add a note.");
      return;
    }
    addFollowUp({
      contactId: form.contactId,
      note: form.note.trim(),
      dueDate: new Date(form.dueDate).toISOString(),
    });
    toast.success("Follow-up added");
    setOpen(false);
    setForm({
      contactId: "",
      note: "",
      dueDate: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
    });
  };

  const renderList = (items: typeof data.followUps) =>
    items.length === 0 ? (
      <EmptyState
        icon={CalendarClock}
        title="Nothing here yet"
        description="Add a follow-up so promising leads don't slip through the cracks."
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add follow-up
          </Button>
        }
      />
    ) : (
      <div className="space-y-3">
        {items.map((item) => {
          const contact = data.contacts.find((c) => c.id === item.contactId);
          const overdue = item.status === "open" && new Date(item.dueDate).getTime() < Date.now();
          return (
            <Card key={item.id}>
              <CardContent className="flex items-start gap-3 p-4">
                <ContactAvatar name={contact?.businessName ?? contact?.name ?? "?"} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{contact?.businessName ?? contact?.name ?? "Deleted contact"}</p>
                    {overdue && (
                      <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-[var(--danger)]">
                        Overdue
                      </span>
                    )}
                    {item.status === "done" && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Done
                      </span>
                    )}
                  </div>
                  <p className={cn("mt-0.5 text-sm text-[var(--muted)]", item.status === "done" && "line-through")}>
                    {item.note}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                    <CalendarClock className="h-3 w-3" />
                    Due {formatDate(item.dueDate, data.settings.timezone)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Toggle follow-up"
                    onClick={() => toggleFollowUp(item.id)}
                  >
                    {item.status === "open" ? <Check className="h-3.5 w-3.5" /> : <Undo2 className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete follow-up"
                    onClick={() => {
                      deleteFollowUp(item.id);
                      toast.success("Follow-up removed");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Follow-ups"
        description="A simple reminder list for promising conversations."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Add follow-up
          </Button>
        }
      />

      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Open ({openItems.length})</TabsTrigger>
          <TabsTrigger value="done">Completed ({doneItems.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="open">{renderList(openItems)}</TabsContent>
        <TabsContent value="done">{renderList(doneItems)}</TabsContent>
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add follow-up</DialogTitle>
            <DialogDescription>Pick a contact and describe the next step.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="follow-contact">Contact</Label>
              <Select
                id="follow-contact"
                value={form.contactId}
                onChange={(event) => setForm({ ...form, contactId: event.target.value })}
              >
                <option value="">Select a contact</option>
                {data.contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.businessName || contact.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="follow-note">Note</Label>
              <Textarea
                id="follow-note"
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Send the pricing sheet and a website demo link…"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="follow-date">Due date</Label>
              <Input
                id="follow-date"
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add follow-up</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
