# Deployment Guide (Vercel)

## 1. Push the project

```bash
git init
git add .
git commit -m "Arrise Digital WhatsApp automation"
git remote add origin <your-repo-url>
git push -u origin main
```

## 2. Import into Vercel

1. Go to <https://vercel.com/new> and import the repository.
2. Framework preset: **Next.js**.
3. Build command: `npm run build`.
4. Output: default (`.next`).

## 3. Add environment variables

In **Project → Settings → Environment Variables**, add the variables you use:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY      (server-only, do not expose)
OPENAI_API_KEY                 (server-only)
OPENAI_MODEL
WHATSAPP_PROVIDER
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_ACCESS_TOKEN
WHATSAPP_VERIFY_TOKEN
WHATSAPP_APP_SECRET
WHATSAPP_API_VERSION
DEFAULT_TIMEZONE
DEFAULT_DAILY_LIMIT
```

Do not prefix secrets with `NEXT_PUBLIC_`.

## 4. Deploy

Press **Deploy**. After it finishes, open the production URL and verify:

- `/dashboard` loads.
- `/api/connection` reports the configured services.
- `/api/quota` returns a quota snapshot.
- `/api/webhooks/whatsapp` answers the Meta verification challenge (if configured).

## 5. WhatsApp webhook

In the Meta app dashboard, set the callback URL to:

```
https://<your-domain>/api/webhooks/whatsapp
```

Use the same value as `WHATSAPP_VERIFY_TOKEN` and subscribe to `messages`.

## 6. Supabase

Run the migration once against your production project:

```bash
supabase link --project-ref <ref>
supabase db push
```

Then map your auth user to an organization (see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)).

## 7. Post-deploy checklist

- [ ] Build passes locally (`npm run build`)
- [ ] Environment variables set for Production and Preview
- [ ] Supabase RLS enabled and tested
- [ ] OpenAI key has a spending limit
- [ ] WhatsApp templates approved
- [ ] Webhook signature secret configured
- [ ] Daily cap shows 25 and blocks correctly
- [ ] Opt-outs exclude contacts from campaigns
- [ ] Analytics export works

## Scaling notes

- The in-memory server quota is a fallback for local/demo use. With Supabase
  configured, quota reservation uses the atomic SQL function.
- Serverless functions are stateless; do not rely on in-memory idempotency across
  instances in production. The `messages` unique idempotency constraint handles this.
- Use a managed Redis or the database for distributed rate limiting if you expose the
  send API publicly.
