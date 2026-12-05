# Campaign Guide

Campaigns let you send a templated, personalised message to a lead group while
respecting the **25-message daily cap**.

## Create a campaign

1. Go to **Communication → Campaigns → New campaign**.
2. Enter a name.
3. Choose a **lead group** (audience) and a **message template**.
4. Pick a tone, then press **Review campaign**.

The summary shows:

- Total contacts and eligible contacts
- Contacts without consent and opted-out contacts
- Remaining daily quota
- Messages planned today
- Estimated days to finish

5. **Save as draft** or **Create & send today**.

## Eligibility rules

A contact is eligible only when:

- `consent_status = granted`
- The phone is not on the suppression list

Opted-out contacts are always skipped, even if they are added to a group later.

## Sending in batches

If a campaign has 100 eligible recipients and the cap is 25, the app sends 25 today
and leaves the rest pending. Press **Continue today** the next day (after midnight
in the configured timezone) to send the next batch. The same campaign cannot bypass
the cap.

## Statuses

| Status | Meaning |
| --- | --- |
| Draft | Not started; editable and deletable |
| Running | Has queued messages and pending recipients |
| Paused | Stopped by the user; can resume |
| Completed | Every eligible recipient has been messaged |
| Failed | Provider-level failure |

## Preview

Open the eye icon on a campaign card to see up to five personalised messages before
sending. Variables are filled from each contact's real data.

## Delivery tracking

- Demo provider: simulates submitted → delivered → read.
- Cloud API: statuses arrive via webhooks and are stored on each message.
- Personal accounts: tracking is unavailable and clearly labelled as such.

## Quota reminders

- Sending is blocked when `sent + reserved = 25`.
- A notification explains when the quota resets.
- Drafts remain editable, previews still work, and templates are unaffected.
- The cap is shared across campaigns and inbox replies.

## Best practices

- Keep messages short and specific to the business.
- Never claim a prior conversation.
- Include a soft call to action.
- Re-check consent before every send.
- Use the follow-up list instead of repeatedly messaging unresponsive leads.
