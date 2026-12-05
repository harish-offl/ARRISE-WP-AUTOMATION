-- ---------------------------------------------------------------------------
-- Arrise Digital — WhatsApp Automation
-- Initial schema: organizations, contacts, campaigns, messages, quota, audit.
-- Run in the Supabase SQL editor or via `supabase db push`.
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Organizations & profiles
-- ---------------------------------------------------------------------------

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Arrise Digital',
  timezone text not null default 'Asia/Kolkata',
  daily_message_limit integer not null default 25 check (daily_message_limit between 1 and 25),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  full_name text,
  role text not null default 'owner' check (role in ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.current_organization_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.profiles where id = auth.uid() limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Contacts & groups
-- ---------------------------------------------------------------------------

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  business_name text,
  phone text not null,
  email text,
  city text,
  business_category text,
  website_status text not null default 'unknown'
    check (website_status in ('none', 'outdated', 'active', 'unknown')),
  website_url text,
  lead_source text,
  notes text,
  tags text[] not null default '{}',
  consent_status text not null default 'unknown'
    check (consent_status in ('unknown', 'granted', 'denied')),
  consent_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, phone)
);

create table if not exists public.contact_groups (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  description text,
  color text not null default '#25d366',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_group_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  group_id uuid not null references public.contact_groups (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (contact_id, group_id)
);

-- ---------------------------------------------------------------------------
-- Templates & campaigns
-- ---------------------------------------------------------------------------

create table if not exists public.message_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  category text,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  group_id uuid references public.contact_groups (id) on delete set null,
  template_id uuid references public.message_templates (id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'running', 'paused', 'completed', 'failed')),
  tone text,
  daily_limit integer not null default 25 check (daily_limit between 1 and 25),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_recipients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'queued', 'sent', 'delivered', 'read', 'failed', 'skipped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, contact_id)
);

-- ---------------------------------------------------------------------------
-- Messages & conversations
-- ---------------------------------------------------------------------------

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  campaign_id uuid references public.campaigns (id) on delete set null,
  contact_id uuid references public.contacts (id) on delete set null,
  provider text not null default 'demo',
  provider_id text,
  idempotency_key text,
  body text not null,
  delivery_status text not null default 'queued'
    check (delivery_status in ('queued', 'submitted', 'sent', 'delivered', 'read', 'failed')),
  error_detail text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, idempotency_key)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  assigned_to text,
  unread_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, contact_id)
);

create table if not exists public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  body text not null,
  delivery_status text not null default 'sent'
    check (delivery_status in ('queued', 'submitted', 'sent', 'delivered', 'read', 'failed')),
  provider_id text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Daily quota
-- ---------------------------------------------------------------------------

create table if not exists public.daily_message_usage (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  usage_date date not null,
  sent_count integer not null default 0 check (sent_count >= 0),
  reserved_count integer not null default 0 check (reserved_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, usage_date)
);

create table if not exists public.message_quota_reservations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  usage_date date not null,
  idempotency_key text not null,
  status text not null default 'reserved'
    check (status in ('reserved', 'submitted', 'released', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, idempotency_key)
);

-- Atomically reserves one message slot. Returns whether the slot was granted and
-- how many slots remain. Concurrency-safe via SELECT ... FOR UPDATE.
create or replace function public.reserve_message_quota(
  p_organization_id uuid,
  p_usage_date date,
  p_limit integer
)
returns table (granted boolean, remaining integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sent integer;
  v_reserved integer;
begin
  insert into public.daily_message_usage (organization_id, usage_date)
  values (p_organization_id, p_usage_date)
  on conflict (organization_id, usage_date) do nothing;

  select sent_count, reserved_count
    into v_sent, v_reserved
    from public.daily_message_usage
   where organization_id = p_organization_id
     and usage_date = p_usage_date
     for update;

  if v_sent + v_reserved >= p_limit then
    return query select false, greatest(p_limit - (v_sent + v_reserved), 0);
    return;
  end if;

  update public.daily_message_usage
     set reserved_count = reserved_count + 1,
         updated_at = now()
   where organization_id = p_organization_id
     and usage_date = p_usage_date;

  return query select true, greatest(p_limit - (v_sent + v_reserved + 1), 0);
end;
$$;

create or replace function public.finalize_message_quota(
  p_organization_id uuid,
  p_usage_date date,
  p_outcome text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_outcome = 'sent' then
    update public.daily_message_usage
       set reserved_count = greatest(reserved_count - 1, 0),
           sent_count = sent_count + 1,
           updated_at = now()
     where organization_id = p_organization_id
       and usage_date = p_usage_date;
  elsif p_outcome = 'released' then
    update public.daily_message_usage
       set reserved_count = greatest(reserved_count - 1, 0),
           updated_at = now()
     where organization_id = p_organization_id
       and usage_date = p_usage_date;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Provider accounts, webhooks, consent, suppression, follow-ups, audit
-- ---------------------------------------------------------------------------

create table if not exists public.whatsapp_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  provider text not null default 'demo' check (provider in ('demo', 'cloud_api', 'personal')),
  display_name text,
  phone_number text,
  status text not null default 'disconnected'
    check (status in ('connected', 'disconnected', 'action_required')),
  capabilities jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete cascade,
  provider text not null default 'cloud_api',
  event_type text,
  payload jsonb not null,
  signature_valid boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  status text not null check (status in ('granted', 'denied', 'unknown')),
  source text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.suppression_list (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contact_id uuid references public.contacts (id) on delete set null,
  phone text not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (organization_id, phone)
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  note text not null,
  due_date timestamptz,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists contacts_org_idx on public.contacts (organization_id);
create index if not exists contacts_phone_idx on public.contacts (phone);
create index if not exists contact_group_members_group_idx on public.contact_group_members (group_id);
create index if not exists contact_group_members_contact_idx on public.contact_group_members (contact_id);
create index if not exists campaigns_org_status_idx on public.campaigns (organization_id, status);
create index if not exists campaign_recipients_campaign_idx on public.campaign_recipients (campaign_id);
create index if not exists messages_org_created_idx on public.messages (organization_id, created_at desc);
create index if not exists messages_campaign_idx on public.messages (campaign_id);
create index if not exists messages_provider_id_idx on public.messages (provider_id);
create index if not exists messages_idempotency_idx on public.messages (organization_id, idempotency_key);
create index if not exists conversations_org_idx on public.conversations (organization_id, updated_at desc);
create index if not exists conversation_messages_conversation_idx on public.conversation_messages (conversation_id, created_at);
create index if not exists daily_usage_org_date_idx on public.daily_message_usage (organization_id, usage_date);
create index if not exists suppression_org_phone_idx on public.suppression_list (organization_id, phone);
create index if not exists follow_ups_org_status_idx on public.follow_ups (organization_id, status, due_date);
create index if not exists audit_logs_org_created_idx on public.audit_logs (organization_id, created_at desc);
create index if not exists webhook_events_created_idx on public.webhook_events (created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'organizations', 'profiles', 'contacts', 'contact_groups', 'message_templates',
    'campaigns', 'campaign_recipients', 'messages', 'conversations',
    'daily_message_usage', 'message_quota_reservations', 'whatsapp_accounts',
    'follow_ups'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security (organization isolation)
-- ---------------------------------------------------------------------------

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.contact_groups enable row level security;
alter table public.contact_group_members enable row level security;
alter table public.message_templates enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_recipients enable row level security;
alter table public.messages enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.daily_message_usage enable row level security;
alter table public.message_quota_reservations enable row level security;
alter table public.whatsapp_accounts enable row level security;
alter table public.webhook_events enable row level security;
alter table public.consent_records enable row level security;
alter table public.suppression_list enable row level security;
alter table public.follow_ups enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "Members can read their organization" on public.organizations;
create policy "Members can read their organization" on public.organizations
  for select using (id = public.current_organization_id());

drop policy if exists "Users can read their profile" on public.profiles;
create policy "Users can read their profile" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

do $$
declare
  t text;
begin
  foreach t in array array[
    'contacts', 'contact_groups', 'contact_group_members', 'message_templates',
    'campaigns', 'campaign_recipients', 'messages', 'conversations',
    'conversation_messages', 'daily_message_usage', 'message_quota_reservations',
    'whatsapp_accounts', 'consent_records', 'suppression_list', 'follow_ups', 'audit_logs'
  ]
  loop
    execute format('drop policy if exists "org isolation" on public.%I', t);
    execute format(
      'create policy "org isolation" on public.%I for all using (organization_id = public.current_organization_id()) with check (organization_id = public.current_organization_id())',
      t
    );
  end loop;
end;
$$;

drop policy if exists "webhook events by org" on public.webhook_events;
create policy "webhook events by org" on public.webhook_events
  for select using (organization_id is null or organization_id = public.current_organization_id());
