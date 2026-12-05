# Installation Guide

## Prerequisites

- Node.js 20+ (tested on Node 24)
- npm 10+
- Optional: a Supabase project, an OpenAI API key, and a WhatsApp Business Platform account

## 1. Install dependencies

```bash
npm install
```

## 2. Create the environment file

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

You can leave every value blank. The app will run in demo mode.

## 3. Start the app

```bash
npm run dev
```

Open <http://localhost:3000>. You should land on the dashboard with seeded demo data.

## 4. Optional: connect real services

- Supabase → [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- OpenAI → [OPENAI_SETUP.md](./OPENAI_SETUP.md)
- WhatsApp → [WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)

Restart the dev server after changing `.env.local`.

## 5. Verify the build

```bash
npm run lint
npm run build
```

## Demo data & reset

The demo workspace is stored in your browser's `localStorage` under
`arrisedigital.whatsapp.v1`. To reset it, go to **Settings → Danger zone → Reset demo
workspace**.

## Notes

- No real messages are sent in demo mode.
- The AI route uses a deterministic fallback when `OPENAI_API_KEY` is missing.
- The 25-message daily cap is enforced by the app and shown on every sending screen.
