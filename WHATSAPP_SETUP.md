# WhatsApp Setup

## The honest technical reality

The **official WhatsApp Business Cloud API** does not send from an ordinary personal
WhatsApp account. It requires:

- A Meta app with the WhatsApp product
- A **WhatsApp Business Account (WABA)**
- A **registered business phone number** (a number not currently active on the
  personal WhatsApp app)
- Messaging permission and approved templates for proactive outreach

There is no supported, permitted API for automating a personal WhatsApp account.
Unofficial libraries that automate personal sessions violate WhatsApp's terms and can
result in a ban. This project does **not** use them.

## Provider architecture

```
getProvider()
 ├─ demo       → simulated, safe, no network
 └─ cloud_api  → official WhatsApp Business Cloud API
```

Select the active provider on **WhatsApp Connection**. If Cloud API keys are missing,
the app stays in demo mode.

## Demo provider

- Simulates submission, delivery, and read receipts.
- Never contacts WhatsApp or a real phone number.
- Perfect for testing campaigns, quota, analytics, and the inbox.

## Official Cloud API setup

1. Create a Meta app at <https://developers.facebook.com> and add the **WhatsApp** product.
2. Create or connect a **WhatsApp Business Account**.
3. Register a business phone number and verify it.
4. Create a **System User** and generate a permanent access token.
5. Copy the **Phone number ID** (not the phone number itself).
6. Submit message templates for approval before proactive outreach.

Add to `.env.local`:

```env
WHATSAPP_PROVIDER=cloud_api
WHATSAPP_PHONE_NUMBER_ID=1234567890
WHATSAPP_ACCESS_TOKEN=EAAG...
WHATSAPP_VERIFY_TOKEN=choose-a-random-string
WHATSAPP_APP_SECRET=your-meta-app-secret
WHATSAPP_API_VERSION=v21.0
```

Restart the server, then open **WhatsApp Connection** and select **Cloud API**.

## Webhook

Point Meta's webhook to:

```
https://your-domain.com/api/webhooks/whatsapp
```

- **Verify token**: must match `WHATSAPP_VERIFY_TOKEN`.
- The GET handler answers Meta's subscription challenge.
- The POST handler verifies `X-Hub-Signature-256` with `WHATSAPP_APP_SECRET`,
  stores events in `webhook_events`, and updates message statuses by provider ID.

Subscribe to the `messages` field to receive delivery/read statuses and inbound replies.

## Quota vs WhatsApp limits

The 25-message daily cap is an **application-level safety limit**. Meta enforces its
own limits based on account quality, template category, and business verification.
The app cap does not guarantee that WhatsApp will accept or deliver a message.

## Consent and policy

- Only message contacts who have given appropriate permission.
- Publicly listed business numbers are **not** automatic consent.
- Honour STOP/opt-out requests immediately (the suppression list is checked before every send).
- Follow Meta's WhatsApp Business Messaging Policy:
  <https://whatsappbusiness.com/policy/>

## Capability matrix

| Capability | Demo | Cloud API | Personal |
| --- | --- | --- | --- |
| Send messages | Simulated | Supported | Not supported |
| Delivery/read status | Simulated | Webhooks | Unavailable |
| Inbound replies | Seeded | Webhooks | Unavailable |
| Templates | Local | WABA approved | N/A |
