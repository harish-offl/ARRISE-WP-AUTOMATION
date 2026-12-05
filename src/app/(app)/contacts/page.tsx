"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Download,
  Pencil,
  Plus,
  Search,
  ShieldOff,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { ContactAvatar } from "@/components/contact-avatar";
import { ContactFormDialog } from "@/components/contact-form-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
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
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import { downloadFile, formatDate, toCsv } from "@/lib/utils";
import type { Contact } from "@/lib/types";

const PAGE_SIZE = 12;

function ContactsContent() {
  const { data, deleteContacts, optOut, assignGroup } = useStore();
  const params = useSearchParams();
  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const [consent, setConsent] = React.useState("all");
  const [groupId, setGroupId] = React.useState(params.get("group") ?? "all");
  const [category, setCategory] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Contact | null>(null);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [optOutOpen, setOptOutOpen] = React.useState(false);
  const [assignOpen, setAssignOpen] = React.useState(false);
  const [assignTarget, setAssignTarget] = React.useState("");

  React.useEffect(() => {
    setQuery(params.get("q") ?? "");
    setGroupId(params.get("group") ?? "all");
  }, [params]);

  const suppressedPhones = React.useMemo(
    () => new Set(data.suppression.map((record) => record.phone)),
    [data.suppression],
  );

  const categories = React.useMemo(
    () => Array.from(new Set(data.contacts.map((contact) => contact.category).filter(Boolean))).sort(),
    [data.contacts],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.contacts.filter((contact) => {
      if (q) {
        const haystack = `${contact.name} ${contact.businessName} ${contact.phone} ${contact.city} ${contact.email}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (consent !== "all" && contact.consentStatus !== consent) return false;
      if (groupId !== "all" && !contact.groupIds.includes(groupId)) return false;
      if (category !== "all" && contact.category !== category) return false;
      return true;
    });
  }, [data.contacts, query, consent, groupId, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const allSelected = pageRows.length > 0 && pageRows.every((row) => selected.includes(row.id));

  React.useEffect(() => {
    setPage(1);
  }, [query, consent, groupId, category]);

  const toggleAll = () => {
    if (allSelected) {
      setSelected((current) => current.filter((id) => !pageRows.some((row) => row.id === id)));
    } else {
      setSelected((current) => Array.from(new Set([...current, ...pageRows.map((row) => row.id)])));
    }
  };

  const toggleOne = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const exportCsv = () => {
    const rows = filtered.map((contact) => ({
      Name: contact.name,
      Business: contact.businessName,
      Phone: contact.phone,
      Email: contact.email,
      City: contact.city,
      Category: contact.category,
      WebsiteStatus: contact.websiteStatus,
      Website: contact.websiteUrl,
      Source: contact.source,
      Consent: contact.consentStatus,
      ConsentDate: contact.consentDate ?? "",
      Tags: contact.tags.join("; "),
      Groups: contact.groupIds
        .map((id) => data.groups.find((group) => group.id === id)?.name ?? id)
        .join("; "),
      Notes: contact.notes,
    }));
    downloadFile(`arrisedigital-contacts-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows));
    toast.success(`${rows.length} contacts exported`);
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Contacts"
        description={`${data.contacts.length} leads in your workspace. Only consented contacts are eligible for campaigns.`}
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button variant="secondary" asChild>
              <a href="/import">
                <Download className="h-4 w-4 rotate-180" /> Import
              </a>
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Add contact
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, business, phone, city…"
                className="pl-9"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 lg:w-auto">
              <Select value={consent} onChange={(event) => setConsent(event.target.value)}>
                <option value="all">All consent</option>
                <option value="granted">Consented</option>
                <option value="unknown">No consent</option>
                <option value="denied">Opted out</option>
              </Select>
              <Select value={groupId} onChange={(event) => setGroupId(event.target.value)}>
                <option value="all">All groups</option>
                {data.groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
              <Select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {selected.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
              <span className="text-xs font-semibold">{selected.length} selected</span>
              <div className="ml-auto flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setAssignOpen(true)}>
                  <Users className="h-3.5 w-3.5" /> Assign group
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setOptOutOpen(true)}>
                  <ShieldOff className="h-3.5 w-3.5" /> Opt out
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No contacts match your filters"
              description="Try a different search term, or import a fresh Excel/CSV file to add leads."
              action={
                <Button onClick={() => setFormOpen(true)} size="sm">
                  <UserPlus className="h-4 w-4" /> Add your first contact
                </Button>
              }
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10 pl-2">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
                        aria-label="Select all"
                      />
                    </TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Consent</TableHead>
                    <TableHead>Groups</TableHead>
                    <TableHead>Added</TableHead>
                    <TableHead className="pr-2 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageRows.map((contact) => {
                    const suppressed = suppressedPhones.has(contact.phone);
                    return (
                      <TableRow key={contact.id}>
                        <TableCell className="pl-2">
                          <input
                            type="checkbox"
                            checked={selected.includes(contact.id)}
                            onChange={() => toggleOne(contact.id)}
                            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
                            aria-label={`Select ${contact.name}`}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <ContactAvatar name={contact.businessName || contact.name} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{contact.businessName || contact.name}</p>
                              <p className="truncate text-xs text-[var(--muted)]">{contact.name}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-mono text-xs">{contact.phone}</TableCell>
                        <TableCell className="text-sm">{contact.city || "—"}</TableCell>
                        <TableCell className="text-sm">{contact.category || "—"}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            <StatusBadge status={contact.consentStatus} />
                            {suppressed && <StatusBadge status="denied" />}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex max-w-[180px] flex-wrap gap-1">
                            {contact.groupIds.slice(0, 2).map((id) => (
                              <span
                                key={id}
                                className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]"
                              >
                                {data.groups.find((group) => group.id === id)?.name ?? id}
                              </span>
                            ))}
                            {contact.groupIds.length > 2 && (
                              <span className="text-[10px] text-[var(--muted)]">+{contact.groupIds.length - 2}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-[var(--muted)]">
                          {formatDate(contact.createdAt, data.settings.timezone)}
                        </TableCell>
                        <TableCell className="pr-2 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Edit contact"
                              onClick={() => {
                                setEditing(contact);
                                setFormOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Opt out contact"
                              onClick={() => {
                                optOut(contact.id, "Manual opt-out from contacts table");
                                toast.success(`${contact.businessName || contact.name} added to suppression list`);
                              }}
                            >
                              <ShieldOff className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
                <p className="text-xs text-[var(--muted)]">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-[var(--muted)]">
                    Page {currentPage} / {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ContactFormDialog open={formOpen} onOpenChange={setFormOpen} contact={editing} />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${selected.length} contact(s)?`}
        description="This removes the contacts from your workspace. Campaign history is kept but will no longer link to these leads."
        confirmLabel="Delete contacts"
        destructive
        onConfirm={() => {
          deleteContacts(selected);
          toast.success(`${selected.length} contact(s) deleted`);
          setSelected([]);
        }}
      />

      <ConfirmDialog
        open={optOutOpen}
        onOpenChange={setOptOutOpen}
        title={`Opt out ${selected.length} contact(s)?`}
        description="Opted-out contacts are added to the suppression list and can never be messaged by a campaign."
        confirmLabel="Add to suppression list"
        destructive
        onConfirm={() => {
          selected.forEach((id) => optOut(id, "Manual bulk opt-out"));
          toast.success(`${selected.length} contact(s) suppressed`);
          setSelected([]);
        }}
      />

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign to a lead group</DialogTitle>
            <DialogDescription>
              Selected contacts will be added to the group you choose.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label>Lead group</Label>
            <Select value={assignTarget} onChange={(event) => setAssignTarget(event.target.value)}>
              <option value="">Select group</option>
              {data.groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </Select>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!assignTarget) {
                  toast.error("Choose a group first");
                  return;
                }
                assignGroup(selected, assignTarget);
                toast.success(`${selected.length} contact(s) added to group`);
                setSelected([]);
                setAssignTarget("");
                setAssignOpen(false);
              }}
            >
              Assign group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ContactsPage() {
  return (
    <React.Suspense fallback={<div className="h-64 skeleton rounded-2xl" />}>
      <ContactsContent />
    </React.Suspense>
  );
}
