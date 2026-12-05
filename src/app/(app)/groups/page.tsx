"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowUpRight, Pencil, Plus, Trash2, UserCheck, UsersRound, Users } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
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
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { contactsInGroup, eligibleInGroup } from "@/lib/eligibility";
import type { ContactGroup } from "@/lib/types";

const colors = ["#25d366", "#128c7e", "#2563eb", "#d97706", "#7c3aed", "#ec4899", "#64748b"];

type GroupForm = { name: string; description: string; color: string };
const emptyForm: GroupForm = { name: "", description: "", color: colors[0] };

export default function GroupsPage() {
  const { data, addGroup, updateGroup, deleteGroup } = useStore();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ContactGroup | null>(null);
  const [form, setForm] = React.useState<GroupForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = React.useState<ContactGroup | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (group: ContactGroup) => {
    setEditing(group);
    setForm({ name: group.name, description: group.description, color: group.color });
    setOpen(true);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Group name is required");
      return;
    }
    if (editing) {
      updateGroup(editing.id, {
        name: form.name.trim(),
        description: form.description.trim(),
        color: form.color,
      });
      toast.success("Group updated");
    } else {
      addGroup({
        name: form.name.trim(),
        description: form.description.trim(),
        color: form.color,
      });
      toast.success("Lead group created");
    }
    setOpen(false);
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Lead Groups"
        description="Segment your leads so every campaign targets the right audience."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> New group
          </Button>
        }
      />

      {data.groups.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No lead groups yet"
          description="Create a group to organise contacts and power your campaigns."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" /> Create group
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.groups.map((group) => {
            const members = contactsInGroup(data, group.id);
            const eligible = eligibleInGroup(data, group.id);
            const campaigns = data.campaigns.filter((campaign) => campaign.groupId === group.id);
            return (
              <Card key={group.id} className="group relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1" style={{ background: group.color }} />
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                        style={{ background: group.color }}
                      >
                        <UsersRound className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold leading-tight">{group.name}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {campaigns.length} campaign{campaigns.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(group)} aria-label="Edit group">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(group)}
                        aria-label="Delete group"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="min-h-[36px] text-sm text-[var(--muted)]">
                    {group.description || "No description yet."}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[var(--surface-2)] p-3">
                      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--muted)]">
                        <Users className="h-3 w-3" /> Members
                      </div>
                      <p className="text-xl font-bold">{members.length}</p>
                    </div>
                    <div className="rounded-xl bg-[var(--surface-2)] p-3">
                      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--muted)]">
                        <UserCheck className="h-3 w-3" /> Eligible
                      </div>
                      <p className="text-xl font-bold text-[var(--primary-strong)]">{eligible.length}</p>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" className="w-full" asChild>
                    <Link href={`/contacts?group=${group.id}`}>
                      View contacts <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit lead group" : "New lead group"}</DialogTitle>
            <DialogDescription>
              Groups bundle contacts for campaigns and analytics.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="group-name">Group name</Label>
              <Input
                id="group-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Website Leads"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="group-description">Description</Label>
              <Textarea
                id="group-description"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="What kind of leads belong in this group?"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Colour</Label>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, color })}
                    className="h-8 w-8 rounded-full ring-offset-2 ring-offset-[var(--surface)] transition-all"
                    style={{
                      background: color,
                      boxShadow: form.color === color ? `0 0 0 2px ${color}` : undefined,
                    }}
                    aria-label={`Choose ${color}`}
                  />
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save changes" : "Create group"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => !value && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name ?? ""}"?`}
        description="Contacts will stay in your workspace but will be removed from this group. Campaigns that reference it may no longer have recipients."
        confirmLabel="Delete group"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            deleteGroup(deleteTarget.id);
            toast.success("Group deleted");
          }
        }}
      />
    </div>
  );
}
