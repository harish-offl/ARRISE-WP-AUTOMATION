# OpenAI Setup

AI generation runs in a **server route** (`/api/ai/generate`). The API key is read
from `process.env.OPENAI_API_KEY` and is never sent to the browser.

## 1. Get an API key

1. Sign in at <https://platform.openai.com>.
2. Go to **API keys → Create new secret key**.
3. Add billing/usage limits as appropriate.

## 2. Configure the environment

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Restart the dev server.

## 3. Test it

Open **Message Templates → AI Studio**, fill in the lead details, and press
**Generate message**. When the key is valid, the badge shows **OpenAI**. Without a
key — or if the request fails — the app returns a safe deterministic fallback and
shows a **Demo fallback** badge.

## What the AI is allowed to do

The system prompt requires the model to:

- Use only the supplied lead data.
- Never invent facts, awards, clients, prices, or prior conversations.
- Match the requested tone and length.
- Keep messages concise and end with an Arrise Digital sign-off.
- Output only message text.

## Safety rules

- Generated messages are **never sent automatically**.
- Every message is editable before saving or sending.
- Campaign approval is required before sending.
- The route validates input with Zod and has a 25-second timeout.
- If OpenAI is unreachable, the route logs the error server-side and returns the fallback.

## Cost control

- Use a small model such as `gpt-4o-mini`.
- Messages are capped at ~400 output tokens.
- The AI route is only called when a user presses Generate/Regenerate.
- Add OpenAI usage limits in the platform dashboard.

## Rotating keys

1. Create a new key in OpenAI.
2. Update `OPENAI_API_KEY` in your hosting provider (e.g. Vercel) and `.env.local`.
3. Redeploy/restart.
4. Delete the old key.
