# Troubleshooting

## The app shows demo data even after I added keys

- Restart the dev server after editing `.env.local`.
- Check `/api/connection` — it reports which services are configured.
- Make sure the variables are set for the correct environment (Production vs Preview on Vercel).

## AI says "Demo fallback"

- `OPENAI_API_KEY` is missing, invalid, or the account has no credit.
- The OpenAI request timed out (25s) or returned an error.
- Check the server logs; the route logs the OpenAI status without exposing the key.
- The fallback is intentional so the app keeps working.

## "Daily limit reached" but I sent fewer than 25

- Reserved sends also count while they are in flight.
- The reset is at midnight in the configured timezone (`Asia/Kolkata` by default).
- Check that the timezone in **Settings** matches your expectation.
- In demo mode, reset the workspace from Settings if data looks inconsistent.

## Excel import finds no valid contacts

- Map the **Phone number** column explicitly.
- Ensure the header row is the first row and cells are not merged.
- Phone numbers should be 10 digits (India) or include a country code.
- Duplicate numbers (already in the app or repeated in the file) are skipped.
- Without a name or business name, a row is invalid.

## Campaign will not start

- The group has no eligible contacts (consent must be `granted`, not suppressed).
- The campaign has no template — edit the draft and choose one.
- The daily cap is already used by other campaigns or inbox replies.
- The campaign is already completed.

## Contacts are skipped unexpectedly

- They replied STOP or were opted out; check the suppression list.
- Their consent status is `unknown` or `denied`.
- Publicly listed numbers are not treated as consent.

## Supabase RLS blocks my queries

- Confirm a row exists in `public.profiles` for your `auth.uid()`.
- `current_organization_id()` resolves from that profile.
- Seed data inserts bypass RLS only when run with the service role or SQL editor.
- Re-run the migration to ensure policies exist.

## WhatsApp webhook verification fails

- The callback URL must be public HTTPS.
- `WHATSAPP_VERIFY_TOKEN` must exactly match the token in Meta.
- The GET handler returns 403 for a mismatch.
- For POST failures, check `WHATSAPP_APP_SECRET` and the `X-Hub-Signature-256` header.

## Build fails

- Ensure Node 20+.
- Delete `.next` and `node_modules`, then reinstall:

```bash
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

- On Windows PowerShell:

```powershell
Remove-Item -Recurse -Force .next, node_modules
Remove-Item package-lock.json
npm install
npm run build
```

## Styling looks wrong

- Tailwind v4 uses `@import "tailwindcss"` in `src/app/globals.css`.
- Keep `@tailwindcss/postcss` in `postcss.config.mjs`.
- Clear the Next.js cache and restart.

## Need a clean slate

Go to **Settings → Danger zone → Reset demo workspace**. This clears the local demo
`localStorage` and reloads the seed data.
