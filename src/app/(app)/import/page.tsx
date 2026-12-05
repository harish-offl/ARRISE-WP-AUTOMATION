"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useStore } from "@/lib/store";
import { normalizePhone } from "@/lib/phone";
import { uid } from "@/lib/utils";
import type { Contact, ImportRow, ImportValidation } from "@/lib/types";

type FieldKey = keyof ImportRow;

const FIELDS: { key: FieldKey; label: string; required?: boolean; hints: string[] }[] = [
  { key: "name", label: "Contact name", hints: ["name", "contact", "person"] },
  { key: "businessName", label: "Business name", hints: ["business", "company", "firm", "shop"] },
  { key: "phone", label: "Phone number", required: true, hints: ["phone", "mobile", "contact", "whatsapp", "number"] },
  { key: "email", label: "Email", hints: ["email", "mail"] },
  { key: "city", label: "City", hints: ["city", "location", "area"] },
  { key: "category", label: "Business category", hints: ["category", "industry", "type"] },
  { key: "websiteStatus", label: "Website status", hints: ["website status", "web status", "site status"] },
  { key: "websiteUrl", label: "Website URL", hints: ["website", "url", "site"] },
  { key: "source", label: "Lead source", hints: ["source", "origin", "channel"] },
  { key: "notes", label: "Notes", hints: ["notes", "remarks", "comment"] },
  { key: "consentStatus", label: "Consent status", hints: ["consent", "permission", "opt"] },
  { key: "consentDate", label: "Consent date", hints: ["consent date", "date"] },
  { key: "tags", label: "Tags", hints: ["tags", "labels"] },
];

const STEP_LABELS = ["Upload", "Map columns", "Validate", "Import"];

function parseConsent(value: string): Contact["consentStatus"] {
  const normalized = value.trim().toLowerCase();
  if (["yes", "y", "true", "1", "granted", "consent", "opted in", "opt-in"].includes(normalized)) {
    return "granted";
  }
  if (["no", "n", "false", "0", "denied", "stop", "opted out", "opt-out", "unsubscribed"].includes(normalized)) {
    return "denied";
  }
  return "unknown";
}

function parseWebsiteStatus(value: string): Contact["websiteStatus"] {
  const normalized = value.trim().toLowerCase();
  if (["none", "no", "no website", "nil", "without"].includes(normalized)) return "none";
  if (["outdated", "old", "redesign", "needs update"].includes(normalized)) return "outdated";
  if (["active", "yes", "live", "working"].includes(normalized)) return "active";
  return "unknown";
}

export default function ImportPage() {
  const { data, addContacts } = useStore();
  const [step, setStep] = React.useState(0);
  const [fileName, setFileName] = React.useState("");
  const [headers, setHeaders] = React.useState<string[]>([]);
  const [rawRows, setRawRows] = React.useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = React.useState<Record<FieldKey, string>>({} as Record<FieldKey, string>);
  const [validations, setValidations] = React.useState<ImportValidation[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState({ imported: 0, skipped: 0 });
  const inputRef = React.useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep(0);
    setFileName("");
    setHeaders([]);
    setRawRows([]);
    setMapping({} as Record<FieldKey, string>);
    setValidations([]);
    setResult({ imported: 0, skipped: 0 });
  };

  const handleFile = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["xlsx", "xls", "csv"].includes(ext)) {
      toast.error("Unsupported file", { description: "Upload an .xlsx, .xls, or .csv file." });
      return;
    }
    setBusy(true);
    try {
      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const matrix = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, blankrows: false, defval: "" });
      if (matrix.length < 2) {
        toast.error("This file has no data rows.");
        setBusy(false);
        return;
      }
      const headerRow = (matrix[0] as string[]).map((value, index) => {
        const label = String(value ?? "").trim();
        return label || `Column ${index + 1}`;
      });
      const rows = matrix.slice(1).map((row) => {
        const record: Record<string, string> = {};
        headerRow.forEach((header, index) => {
          record[header] = String((row as string[])[index] ?? "").trim();
        });
        return record;
      });
      const auto: Record<FieldKey, string> = {} as Record<FieldKey, string>;
      FIELDS.forEach((field) => {
        const match = headerRow.find((header) =>
          field.hints.some((hint) => header.toLowerCase().includes(hint)),
        );
        auto[field.key] = match ?? "";
      });
      setFileName(file.name);
      setHeaders(headerRow);
      setRawRows(rows);
      setMapping(auto);
      setStep(1);
      toast.success(`Loaded ${rows.length} rows from ${file.name}`);
    } catch {
      toast.error("Could not read this file. Please check the format.");
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const validate = () => {
    if (!mapping.phone) {
      toast.error("Map the phone number column to continue.");
      return;
    }
    const existingPhones = new Set(data.contacts.map((contact) => contact.phone));
    const suppressedPhones = new Set(data.suppression.map((record) => record.phone));
    const seen = new Set<string>();
    const results: ImportValidation[] = rawRows.map((row) => {
      const get = (key: FieldKey) => (mapping[key] ? String(row[mapping[key]] ?? "") : "");
      const phone = normalizePhone(get("phone"));
      const errors: string[] = [];
      if (!get("name") && !get("businessName")) errors.push("Missing name");
      if (!phone.valid) errors.push(phone.reason ?? "Invalid phone");
      const duplicate =
        existingPhones.has(phone.normalized) || seen.has(phone.normalized);
      if (duplicate) errors.push("Duplicate phone");
      seen.add(phone.normalized);
      const consentStatus = parseConsent(get("consentStatus"));
      return {
        row: {
          name: get("name"),
          businessName: get("businessName"),
          phone: get("phone"),
          email: get("email"),
          city: get("city"),
          category: get("category"),
          websiteStatus: get("websiteStatus"),
          websiteUrl: get("websiteUrl"),
          source: get("source") || "Excel import",
          notes: get("notes"),
          consentStatus: get("consentStatus"),
          consentDate: get("consentDate"),
          tags: get("tags"),
        },
        normalizedPhone: phone.normalized,
        valid: phone.valid && !!(get("name") || get("businessName")),
        duplicate,
        suppressed: suppressedPhones.has(phone.normalized),
        noConsent: consentStatus !== "granted",
        errors,
      };
    });
    setValidations(results);
    setStep(2);
  };

  const importNow = () => {
    const toImport = validations.filter(
      (item) => item.valid && !item.duplicate,
    );
    if (toImport.length === 0) {
      toast.error("No valid contacts to import.");
      return;
    }
    const contacts: Contact[] = toImport.map((item) => ({
      id: uid("ct"),
      name: item.row.name || item.row.businessName,
      businessName: item.row.businessName,
      phone: item.normalizedPhone,
      email: item.row.email,
      city: item.row.city,
      category: item.row.category,
      websiteStatus: parseWebsiteStatus(item.row.websiteStatus),
      websiteUrl: item.row.websiteUrl,
      source: item.row.source || "Excel import",
      notes: item.row.notes,
      consentStatus: parseConsent(item.row.consentStatus),
      consentDate: item.row.consentDate || null,
      tags: item.row.tags
        .split(/[,;|]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      groupIds: [],
      createdAt: new Date().toISOString(),
    }));
    const response = addContacts(contacts);
    setResult({ imported: response.added, skipped: response.skipped });
    setStep(3);
    toast.success(`${response.added} contacts imported`);
  };

  const exportInvalid = async () => {
    const XLSX = await import("xlsx");
    const rows = validations
      .filter((item) => !item.valid || item.duplicate)
      .map((item) => ({
        Name: item.row.name,
        Business: item.row.businessName,
        Phone: item.row.phone,
        NormalizedPhone: item.normalizedPhone,
        Email: item.row.email,
        City: item.row.city,
        Errors: item.errors.join("; "),
      }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Invalid rows");
    XLSX.writeFile(book, `arrisedigital-invalid-import-${Date.now()}.xlsx`);
  };

  const counts = {
    total: validations.length,
    valid: validations.filter((item) => item.valid && !item.duplicate).length,
    invalid: validations.filter((item) => !item.valid).length,
    duplicate: validations.filter((item) => item.duplicate).length,
    noConsent: validations.filter((item) => item.noConsent).length,
    suppressed: validations.filter((item) => item.suppressed).length,
  };

  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Excel Import"
        description="Upload .xlsx, .xls, or .csv files, map columns, validate phone numbers, and import leads safely."
        actions={
          step > 0 ? (
            <Button variant="secondary" onClick={reset}>
              <RefreshCw className="h-4 w-4" /> Start over
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {STEP_LABELS.map((label, index) => (
          <React.Fragment key={label}>
            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                index === step
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-[var(--primary-strong)]"
                  : index < step
                    ? "border-[var(--border)] bg-[var(--surface)] text-[var(--text-soft)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                  index <= step ? "bg-[var(--primary)] text-[#052e26]" : "bg-[var(--surface-3)]"
                }`}
              >
                {index < step ? <CheckCircle2 className="h-3 w-3" /> : index + 1}
              </span>
              {label}
            </div>
            {index < STEP_LABELS.length - 1 && <span className="text-[var(--muted)]">→</span>}
          </React.Fragment>
        ))}
      </div>

      {step === 0 && (
        <Card>
          <CardContent className="p-6">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
                dragging
                  ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]"
                  : "border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--primary)]"
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]">
                <Upload className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold">Drop your Excel or CSV file here</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  or click to browse — .xlsx, .xls, .csv up to 10 MB
                </p>
              </div>
              <Button disabled={busy} type="button">
                {busy ? "Reading file…" : "Choose file"}
              </Button>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
                event.target.value = "";
              }}
            />
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary-strong)]" />
              <span>
                A phone number is validated and normalised, but it is <b>not</b> consent. Only rows with
                recorded consent are eligible for campaigns.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Map columns</CardTitle>
            <CardDescription>
              We auto-detected your headers. Adjust any mapping, then validate.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--text-soft)]">
                    {field.label}
                    {field.required && <span className="ml-1 text-[var(--danger)]">*</span>}
                  </label>
                  <Select
                    value={mapping[field.key] ?? ""}
                    onChange={(event) =>
                      setMapping((current) => ({ ...current, [field.key]: event.target.value }))
                    }
                  >
                    <option value="">— Not mapped —</option>
                    {headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </Select>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--border)]">
              <div className="border-b border-[var(--border)] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Preview · first {Math.min(5, rawRows.length)} rows
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    {headers.slice(0, 7).map((header) => (
                      <TableHead key={header}>{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rawRows.slice(0, 5).map((row, index) => (
                    <TableRow key={index}>
                      {headers.slice(0, 7).map((header) => (
                        <TableCell key={header} className="max-w-[180px] truncate text-xs">
                          {row[header] || "—"}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-between">
              <Button variant="secondary" onClick={reset}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button onClick={validate}>
                Validate {rawRows.length} rows <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total rows", value: counts.total, tone: "" },
              { label: "Valid", value: counts.valid, tone: "text-[var(--primary-strong)]" },
              { label: "Invalid", value: counts.invalid, tone: "text-[var(--danger)]" },
              { label: "Duplicates", value: counts.duplicate, tone: "text-amber-600 dark:text-amber-400" },
              { label: "No consent", value: counts.noConsent, tone: "text-amber-600 dark:text-amber-400" },
              { label: "Suppressed", value: counts.suppressed, tone: "text-[var(--danger)]" },
            ].map((item) => (
              <Card key={item.label}>
                <CardContent className="p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--muted)]">{item.label}</p>
                  <p className={`text-2xl font-bold ${item.tone}`}>{item.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Validation results</CardTitle>
                <CardDescription>{fileName}</CardDescription>
              </div>
              <Button variant="secondary" size="sm" onClick={exportInvalid}>
                <Download className="h-3.5 w-3.5" /> Export invalid rows
              </Button>
            </CardHeader>
            <CardContent className="px-0">
              {validations.filter((item) => !item.valid || item.duplicate).length === 0 ? (
                <div className="mx-5 mb-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> All rows are valid. Ready to import.
                </div>
              ) : (
                <div className="max-h-[320px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-5">Row</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Issues</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {validations.map((item, index) =>
                        !item.valid || item.duplicate ? (
                          <TableRow key={index}>
                            <TableCell className="pl-5 text-xs text-[var(--muted)]">{index + 2}</TableCell>
                            <TableCell className="text-sm">{item.row.name || item.row.businessName || "—"}</TableCell>
                            <TableCell className="font-mono text-xs">{item.row.phone || "—"}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {item.errors.map((error) => (
                                  <span key={error} className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-[var(--danger)]">
                                    {error}
                                  </span>
                                ))}
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : null,
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-[var(--border)] px-5 pt-4">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={importNow} disabled={counts.valid === 0}>
                  <Users className="h-4 w-4" /> Import {counts.valid} contacts
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 3 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] text-[var(--primary-strong)]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xl font-bold">Import complete</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {result.imported} contacts imported · {result.skipped} skipped as duplicates
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={reset} variant="secondary">
                <Upload className="h-4 w-4" /> Import another file
              </Button>
              <Button asChild>
                <a href="/contacts">
                  <Users className="h-4 w-4" /> View contacts
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 0 && rawRows.length === 0 && (
        <EmptyState
          icon={FileSpreadsheet}
          title="No file loaded yet"
          description="Upload an Excel or CSV export of your leads to begin. Column mapping happens in the next step."
        />
      )}

      {step === 2 && counts.valid === 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4" /> No valid contacts found. Fix the issues and re-upload, or go
          back to adjust the column mapping.
        </div>
      )}
    </div>
  );
}
