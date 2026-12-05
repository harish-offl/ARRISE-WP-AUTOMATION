# User Guide

A simple walkthrough of the Arrise Digital WhatsApp Automation app.

## First login

Open the app and you land on the **Dashboard**. The seeded demo workspace includes
sample leads, campaigns, templates, conversations, and message history.

## Dashboard

- **Daily message limit** card: remaining messages out of 25, reset time, and usage bar.
- Lead, eligibility, campaign, delivery, reply, and failure metrics.
- 14-day messaging activity and status breakdown.
- Recent campaigns, follow-ups, and activity log.

## Connecting WhatsApp

Go to **WhatsApp Connection**:

- **Demo provider** — safe simulation (default).
- **Cloud API** — official WhatsApp Business Platform; requires environment keys.
- **Personal WhatsApp** — not supported; the page explains why.

No unofficial session automation is used.

## Importing leads

1. **Lead Management → Excel Import**.
2. Upload `.xlsx`, `.xls`, or `.csv`.
3. Check the auto-mapped columns.
4. Validate and review the summary.
5. Import valid contacts.

Export invalid rows to fix them in Excel, then re-import.

## Managing contacts

- **Contacts**: search, filter by consent/group/category, select multiple for bulk
  actions, add or edit, opt out, export CSV.
- **Lead Groups**: create segments with colours and descriptions, view member and
  eligibility counts.

## Templates and AI

- **Message Templates**: create/edit/duplicate/delete, preview with sample data.
  Variables: `{{business_name}}`, `{{contact_name}}`, `{{city}}`,
  `{{website_status}}`, `{{company_name}}`.
- **AI Studio**: fill lead details, choose tone and length, generate, edit, copy, or
  save as a template. Generated text is never sent automatically.

## Campaigns

1. Create a campaign with a lead group and template.
2. Review eligibility and today's plan.
3. Save as draft or send today's batch.
4. Use **Continue today**, **Pause**, or **Resume** as needed.

A large campaign automatically spans multiple days to respect the cap.

## Inbox

- Browse conversations, read threads, and reply.
- Replies count toward today's 25-message cap.
- Open the right panel (desktop) to see contact details, assign the conversation, add
  a follow-up, or opt the contact out.

## Analytics and logs

- **Campaign Analytics**: filter by range, campaign, and group; export to Excel.
- **Message Logs**: search every message, view errors and provider IDs, export to Excel.

## Follow-ups

Add reminders with a due date. Overdue items are highlighted. Mark them done when
complete.

## Settings

- Business name, sender name, and timezone (quota reset).
- Provider status and link to the connection page.
- AI model, default tone, and length.
- Daily limit (max 25) and campaign approval.
- Light/dark theme.
- Reset the demo workspace.

## Opt-outs

Opt-outs can be recorded from Contacts or the Inbox. Suppressed contacts:

- Are excluded from every campaign immediately.
- Cannot be re-added to campaigns unless consent is explicitly recorded again.
- Remain visible in history for audit purposes.

## Privacy and consent

Only contact people who have given permission. Publicly listed business numbers are
not automatic consent. Honour STOP requests and follow WhatsApp's business policy.
