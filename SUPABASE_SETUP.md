# Supabase Setup

The demo app persists to `localStorage`. When Supabase is configured, the schema and
server quota functions in `supabase/` are ready for a production deployment.

## 1. Create a project

1. Go to <https://supabase.com/dashboard> and create a project.
2. Copy the **Project URL** and **anon key** from *Settings → API*.
3. Copy the **service_role key** (server-only) from the same page.

Add them to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser. It is only used by server routes.

## 2. Run the migration

Using the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Or open the **SQL Editor**, paste the contents of
`supabase/migrations/0001_init.sql`, and run it.

This creates:

- `organizations`, `profiles`
- `contacts`, `contact_groups`, `contact_group_members`
- `message_templates`, `campaigns`, `campaign_recipients`, `messages`
- `conversations`, `conversation_messages`
- `daily_message_usage`, `message_quota_reservations`
- `whatsapp_accounts`, `webhook_events`
- `consent_records`, `suppression_list`, `follow_ups`, `audit_logs`

It also enables **Row Level Security** with organization isolation and installs the
atomic quota functions:

- `reserve_message_quota(org, date, limit)` — reserves one slot under `SELECT … FOR UPDATE`
- `finalize_message_quota(org, date, outcome)` — converts a reservation to sent or releases it

## 3. Create your organization + profile

1. Sign up a user in your app or the Supabase dashboard.
2. In the SQL editor, run:

```sql
insert into public.organizations (name, timezone, daily_message_limit)
values ('Arrise Digital', 'Asia/Kolkata', 25)
returning id;

insert into public.profiles (id, organization_id, full_name, role)
select id, '<organization-id>', 'Arrise Admin', 'owner'
from auth.users
where email = 'you@example.com'
on conflict (id) do update
  set organization_id = excluded.organization_id;
```

Or run `supabase/seed.sql` for a ready-made demo organization with a fixed id
(`00000000-0000-0000-0000-000000000001`).

## 4. Seed demo data (optional)

Run `supabase/seed.sql`. It inserts:

- A demo organization
- Lead groups, contacts, and templates
- A draft campaign
- Today's quota row
- A demo provider account

## 5. Verify RLS

The policies use `public.current_organization_id()`, which resolves the signed-in
user's organization from `profiles`. Test that a user can only read rows for their
own organization.

## Schema notes

- UUID primary keys, foreign keys, indexes, and `created_at` / `updated_at`.
- `messages` has a unique `(organization_id, idempotency_key)` constraint for dedupe.
- `daily_message_usage` has a unique `(organization_id, usage_date)` constraint.
- `suppression_list` is checked immediately before sends in the application layer.

## Production checklist

- [ ] Enable email or OAuth auth in Supabase
- [ ] Create the organization + profile mapping
- [ ] Keep the service role key only in server env vars
- [ ] Point `organizationId` in the send route to the authenticated user's org
- [ ] Configure webhooks → [WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)
- [ ] Back up the database and monitor quota rows
