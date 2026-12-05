import Link from "next/link";
import {
  BookOpen,
  Cloud,
  Database,
  FileSpreadsheet,
  Gauge,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const envVars = [
  ["NEXT_PUBLIC_SUPABASE_URL", "Supabase project URL"],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", "Supabase anon key (browser-safe)"],
  ["SUPABASE_SERVICE_ROLE_KEY", "Server-only service key (never expose)"],
  ["OPENAI_API_KEY", "Server-only OpenAI key"],
  ["OPENAI_MODEL", "Default model, e.g. gpt-4o-mini"],
  ["WHATSAPP_PROVIDER", "demo or cloud_api"],
  ["WHATSAPP_PHONE_NUMBER_ID", "Cloud API phone number ID"],
  ["WHATSAPP_ACCESS_TOKEN", "Cloud API access token (server-only)"],
  ["WHATSAPP_VERIFY_TOKEN", "Webhook verification token"],
  ["WHATSAPP_APP_SECRET", "Webhook signature secret"],
  ["WHATSAPP_API_VERSION", "Graph API version, e.g. v21.0"],
];

const docs = [
  ["README.md", "Overview, features, and quick start"],
  ["INSTALLATION.md", "Local setup step by step"],
  ["SUPABASE_SETUP.md", "Database, migrations, RLS"],
  ["OPENAI_SETUP.md", "AI key and prompt configuration"],
  ["WHATSAPP_SETUP.md", "Cloud API and provider architecture"],
  ["EXCEL_IMPORT_GUIDE.md", "Column mapping and validation"],
  ["CAMPAIGN_GUIDE.md", "Building and sending campaigns"],
  ["USER_GUIDE.md", "Day-to-day usage"],
  ["DEPLOYMENT_GUIDE.md", "Deploy to Vercel"],
  ["TROUBLESHOOTING.md", "Common issues and fixes"],
];

export default function DocsPage() {
  return (
    <div className="animate-float-in space-y-5">
      <PageHeader
        title="Documentation"
        description="How the Arrise Digital WhatsApp automation app works, in plain English."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[var(--primary-strong)]" /> Quick start
          </CardTitle>
          <CardDescription>You are in demo mode until real provider keys are added.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--muted)]">
          <p>
            The app ships with a full demo workspace: sample leads, templates, campaigns, conversations, and
            historical message logs. Everything works locally without any external service.
          </p>
          <div className="rounded-xl bg-[var(--surface-2)] p-3 font-mono text-xs text-[var(--text-soft)]">
            <p>npm install</p>
            <p>cp .env.example .env.local</p>
            <p>npm run dev</p>
          </div>
          <p>
            To use real services, add the environment variables below and follow the setup documents. Without
            them, AI uses a safe template fallback and messaging stays simulated.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-[var(--primary-strong)]" /> Daily 25-message quota
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <ol className="list-decimal space-y-1.5 pl-4">
              <li>A quota slot is reserved before a message is submitted to the provider.</li>
              <li>Reservations and sends are recorded per calendar day in the configured timezone.</li>
              <li>Quota is released only if the provider confirms the message was not submitted.</li>
              <li>Successfully submitted messages keep their slot even if delivery later fails.</li>
              <li>The cap is shared across campaigns and inbox replies and resets at local midnight.</li>
            </ol>
            <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
              This is an application-level safety limit, not a guarantee against WhatsApp restrictions. Meta
              also enforces its own messaging limits and policies.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-[var(--primary-strong)]" /> WhatsApp provider truth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <p>
              The official WhatsApp Business Cloud API requires a WhatsApp Business Platform account and a
              registered business phone number. It does not send from an ordinary personal WhatsApp account.
            </p>
            <p>
              This project exposes a provider abstraction: <b>demo</b> (safe simulation) and <b>cloud_api</b>{" "}
              (official). Personal-account sending is intentionally not implemented because no supported,
              permitted method exists. No session hijacking or anti-ban evasion is used.
            </p>
            <Link href="/connection" className="inline-block text-sm font-medium text-[var(--primary-strong)] hover:underline">
              Open connection settings →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[var(--primary-strong)]" /> Excel import
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <p>
              Upload .xlsx, .xls, or .csv files. The wizard reads the sheet with SheetJS, maps columns, validates
              and normalises phones to international format, detects duplicates, flags missing consent, and
              lets you export invalid rows for correction.
            </p>
            <p>
              A phone number is never treated as consent. Only contacts with recorded consent can receive
              campaigns.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--primary-strong)]" /> AI generation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <p>
              The AI studio calls a server route. The OpenAI key never reaches the browser. If the key is
              missing or the request fails, a deterministic, safe fallback message is returned.
            </p>
            <p>
              Generated messages are always editable, can be saved as templates, and are never sent
              automatically. Approval is required before a campaign.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--primary-strong)]" /> Database
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <p>
              The production schema lives in <code className="rounded bg-[var(--surface-2)] px-1">supabase/migrations</code>.
              Tables include organizations, contacts, groups, templates, campaigns, recipients, messages,
              conversations, quota reservations, webhook events, consent records, suppression, follow-ups, and
              audit logs.
            </p>
            <p>
              Row Level Security isolates data per organization. The quota reservation uses an atomic
              PostgreSQL function so concurrent campaigns cannot exceed the cap.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--primary-strong)]" /> Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--muted)]">
            <ul className="list-disc space-y-1 pl-4">
              <li>Zod validation on API routes.</li>
              <li>Secrets only on the server.</li>
              <li>RLS and organization scoping in Supabase.</li>
              <li>Webhook signature verification.</li>
              <li>Audit logging of sensitive actions.</li>
              <li>Opt-out and suppression checked immediately before sending.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--primary-strong)]" /> Environment variables
          </CardTitle>
          <CardDescription>Copy .env.example to .env.local and fill what you have.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-5 py-2">Variable</th>
                  <th className="px-5 py-2">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {envVars.map(([name, purpose]) => (
                  <tr key={name} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-5 py-2 font-mono text-xs">{name}</td>
                    <td className="px-5 py-2 text-[var(--muted)]">{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[var(--primary-strong)]" /> Repository documents
          </CardTitle>
          <CardDescription>Full guides are included in the project root.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {docs.map(([file, description]) => (
              <div key={file} className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2">
                <Cloud className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-semibold">{file}</p>
                  <p className="truncate text-xs text-[var(--muted)]">{description}</p>
                </div>
                <Badge variant="neutral" className="ml-auto shrink-0">
                  docs
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
