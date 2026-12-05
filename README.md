# Arrise Digital — WhatsApp Automation

**Partners in Progress.** A premium WhatsApp-automation dashboard for Arrise Digital: Excel lead imports, AI-personalised messages, campaign management, delivery tracking, analytics, and a **strict 25-message daily application cap**.

> The app runs fully in **demo mode** out of the box. No WhatsApp, OpenAI, or Supabase account is required to explore every screen.

---

## Why demo mode first

The official **WhatsApp Business Cloud API** requires a WhatsApp Business Platform account and a registered business phone number. It does **not** connect to an ordinary personal WhatsApp account. This project is honest about that:

- It ships a **provider abstraction** with a safe `demo` provider and an official `cloud_api` provider.
- It never uses unofficial session libraries, anti-ban evasion, or personal-account session manipulation.
- Without provider keys, all messaging is simulated locally. No real messages are sent.

The 25-message cap is an **application-level safety limit**. It is not a guarantee against WhatsApp restrictions — Meta also enforces its own messaging limits and policies.

---

## Features

| Area | What is included |
| --- | --- |
| Dashboard | Live metrics, daily quota meter, activity charts, recent campaigns, follow-ups |
| WhatsApp Connection | Provider selection, capability matrix, honest Cloud API setup checklist |
| Inbox | WhatsApp-style conversations, replies (quota-aware), assignment, follow-ups, opt-out |
| Campaigns | Wizard, per-recipient preview, quota-aware batch sending, pause/resume, multi-day scheduling |
| Message Templates | CRUD, duplicate, categories, variable insertion, sample previews |
| AI Studio | OpenAI-backed generation with safe fallback, tone/length control, save as template |
| Automation | Built-in safeguards plus optional reminders |
| Contacts | Search, filters, bulk group assignment, opt-out, CSV export, add/edit |
| Lead Groups | Segmented audiences with eligibility counts |
| Excel Import | `.xlsx` / `.xls` / `.csv`, column mapping, phone validation, duplicate & consent checks, export invalid rows |
| Analytics | Range/campaign/group filters, delivery & reply metrics, quota utilisation, Excel export |
| Message Logs | Full log with statuses, errors, provider IDs, Excel export |
| Follow-ups | Open/completed reminders with due dates |
| Settings | Branding, timezone, provider, AI defaults, cap, theme, reset demo |
| Security | Server-only secrets, Zod validation, rate limiting, RLS schema, webhook signatures |
| Docs | In-app documentation plus the guides in this repo |

---

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** with a WhatsApp-inspired design system
- shadcn-style UI primitives (Radix UI + CVA + Lucide)
- **Framer Motion**-style transitions, **Recharts** charts, **Sonner** toasts
- **Supabase** PostgreSQL schema, RLS, and atomic quota functions
- **OpenAI** server-side message generation (with deterministic fallback)
- **SheetJS (xlsx)** for Excel/CSV import and export
- **Provider abstraction** for demo and official Cloud API sending

---

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The app redirects to `/dashboard` and loads a seeded demo workspace.

### Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run start    # run the production build
npm run lint     # eslint
```

---

## Project structure

```
src/
  app/
    (app)/            # authenticated-style dashboard routes
      dashboard/ connection/ inbox/ campaigns/ templates/ automation/
      contacts/ groups/ import/ analytics/ logs/ follow-ups/ settings/ docs/
    api/
      ai/generate/        # server-side OpenAI route (fallback if no key)
      connection/         # reports which env vars are configured
      messages/send/      # quota-enforced provider send endpoint
      quota/              # server quota snapshot
      webhooks/whatsapp/  # GET verify + POST statuses (signature-checked)
    layout.tsx  page.tsx  globals.css
  components/         # app shell, UI primitives, charts, dialogs
  lib/
    store.tsx         # demo workspace state (localStorage) + quota actions
    quota.ts          # timezone-aware daily quota helpers
    analytics.ts      # chart & metric derivations
    eligibility.ts    # consent + suppression checks
    providers/        # demo + Cloud API providers
    server/quota.ts   # server-side reservation store / Supabase RPC bridge
supabase/
  migrations/0001_init.sql   # full schema, RLS, atomic quota functions
  seed.sql                   # demo data for a Supabase deployment
```

---

## How the daily cap works

1. The app computes the day in the configured timezone (default `Asia/Kolkata`).
2. Before sending, a quota slot is **reserved** (client demo store and server route).
3. A send is recorded as **sent** only after the provider accepts it.
4. The slot is **released** only when the provider explicitly rejects the message.
5. Successfully submitted messages keep their slot even if delivery fails later.
6. Campaigns with more recipients than the remaining quota are scheduled across multiple days.
7. Opted-out and non-consented contacts are excluded and cannot be bypassed by creating another campaign.

In production with Supabase configured, `reserve_message_quota` runs inside PostgreSQL with `SELECT ... FOR UPDATE`, so concurrent campaigns cannot exceed the cap.

---

## Configuration

Copy `.env.example` to `.env.local`. All values are optional for demo mode.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (browser-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service key |
| `OPENAI_API_KEY` | Server-only OpenAI key |
| `OPENAI_MODEL` | Model name (default `gpt-4o-mini`) |
| `WHATSAPP_PROVIDER` | `demo` or `cloud_api` |
| `WHATSAPP_PHONE_NUMBER_ID` | Cloud API phone number ID |
| `WHATSAPP_ACCESS_TOKEN` | Cloud API access token |
| `WHATSAPP_VERIFY_TOKEN` | Webhook verification token |
| `WHATSAPP_APP_SECRET` | Webhook signature secret |
| `WHATSAPP_API_VERSION` | Graph API version |
| `DEFAULT_TIMEZONE` | Quota timezone (default `Asia/Kolkata`) |
| `DEFAULT_DAILY_LIMIT` | Hard cap (max 25) |

---

## Documentation

- [INSTALLATION.md](./INSTALLATION.md)
- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- [OPENAI_SETUP.md](./OPENAI_SETUP.md)
- [WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)
- [EXCEL_IMPORT_GUIDE.md](./EXCEL_IMPORT_GUIDE.md)
- [CAMPAIGN_GUIDE.md](./CAMPAIGN_GUIDE.md)
- [USER_GUIDE.md](./USER_GUIDE.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

---

## License

Internal project for Arrise Digital. © Arrise Digital — Partners in Progress.
