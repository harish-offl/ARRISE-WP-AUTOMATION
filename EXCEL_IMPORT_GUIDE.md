# Excel Import Guide

The import wizard is at **Lead Management → Excel Import**. It accepts `.xlsx`,
`.xls`, and `.csv` files.

## Step 1 — Upload

Drag a file onto the drop zone or click to browse. The first sheet is read with
SheetJS. The first non-empty row is treated as the header row.

## Step 2 — Map columns

The app guesses mappings from common header names. Adjust any field with the
dropdowns. The **Phone number** mapping is required.

Supported fields:

| Field | Notes |
| --- | --- |
| Contact name | Used if business name is missing |
| Business name | Preferred display name |
| Phone number | Validated and normalised (default country India, +91) |
| Email | Optional |
| City | Optional |
| Business category | Optional |
| Website status | `none`, `outdated`, `active`, `unknown` |
| Website URL | Optional |
| Lead source | Defaults to "Excel import" |
| Notes | Optional |
| Consent status | `yes/granted`, `no/denied`, or blank (unknown) |
| Consent date | Optional |
| Tags | Comma, semicolon, or pipe separated |

## Step 3 — Validate

For every row the app checks:

- **Phone validity** — normalised to international format.
- **Missing name/business** — invalid.
- **Duplicates** — against existing contacts and within the file.
- **Suppression** — phones already opted out.
- **Consent** — rows without consent are imported but flagged and excluded from campaigns.

A summary shows total rows, valid, invalid, duplicates, no-consent, and suppressed
counts. **Export invalid rows** downloads an `.xlsx` file with error reasons.

## Step 4 — Import

Only valid, non-duplicate rows are imported. Contacts keep an `unknown` consent
status unless the file explicitly marks consent as granted. A phone number is never
treated as consent.

## Recommended columns

```csv
Contact Name,Business Name,Phone Number,Email,City,Business Category,Website Status,Website URL,Lead Source,Notes,Consent Status,Tags
Rohan Sharma,Shree Vijay Textiles,+919876543210,rohan@example.in,Indore,Retail,No website,,Referral,Met at expo,Yes,no-website; retail
```

## Tips

- Keep one phone number per row.
- Use international format (`+91…`) when possible.
- Do not merge cells; keep a clean header row.
- Store consent evidence outside the app as well (email, form, call recording).
- Large files: split into batches under 10 MB.
