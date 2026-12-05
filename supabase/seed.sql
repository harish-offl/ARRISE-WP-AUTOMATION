-- ---------------------------------------------------------------------------
-- Demo seed for the Supabase-backed deployment.
-- Run AFTER the migration. Safe to re-run (uses ON CONFLICT DO NOTHING).
--
-- After you create your own auth user (Sign up in the app), link it to the
-- demo organization:
--   insert into public.profiles (id, organization_id, full_name, role)
--   select id, '00000000-0000-0000-0000-000000000001', 'Arrise Admin', 'owner'
--   from auth.users where email = 'you@example.com'
--   on conflict (id) do update set organization_id = excluded.organization_id;
-- ---------------------------------------------------------------------------

insert into public.organizations (id, name, timezone, daily_message_limit)
values ('00000000-0000-0000-0000-000000000001', 'Arrise Digital', 'Asia/Kolkata', 25)
on conflict (id) do nothing;

insert into public.contact_groups (id, organization_id, name, description, color) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Website Leads', 'Businesses without a professional website', '#25d366'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'E-commerce Prospects', 'Retailers ready to sell online', '#128c7e'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'High Intent', 'Warm leads that requested a callback', '#d97706')
on conflict (id) do nothing;

insert into public.contacts (
  id, organization_id, name, business_name, phone, email, city, business_category,
  website_status, website_url, lead_source, notes, tags, consent_status, consent_date
) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Rohan Sharma', 'Shree Vijay Textiles', '+919876543201', 'rohan@shreevijay.in', 'Indore', 'Retail', 'none', '', 'Excel import', 'Met at local business meetup.', '{no-website,retail}', 'granted', now() - interval '10 days'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Priya Verma', 'Urban Threads Boutique', '+919876543202', 'priya@urbanthreads.in', 'Bhopal', 'Beauty & Wellness', 'outdated', 'https://urbanthreads.in', 'Referral', '', '{outdated}', 'granted', now() - interval '9 days'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Amit Patel', 'Agarwal Electronics', '+919876543203', 'amit@agarwalelectronics.in', 'Surat', 'Retail', 'none', '', 'Google Maps', '', '{no-website,retail}', 'granted', now() - interval '8 days'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Sneha Gupta', 'The Spice Route Cafe', '+919876543204', 'sneha@spiceroute.in', 'Ahmedabad', 'Restaurant', 'active', 'https://spiceroute.in', 'Website', '', '{active}', 'granted', now() - interval '7 days'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Vikram Singh', 'GreenLeaf Organics', '+919876543205', 'vikram@greenleaf.in', 'Pune', 'Manufacturing', 'unknown', '', 'Excel import', 'No consent recorded yet.', '{organic}', 'unknown', null),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Neha Jain', 'Bright Future Coaching', '+919876543206', 'neha@brightfuture.in', 'Jaipur', 'Education', 'none', '', 'Instagram', '', '{no-website,education}', 'granted', now() - interval '5 days')
on conflict (organization_id, phone) do nothing;

insert into public.contact_group_members (organization_id, contact_id, group_id) values
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001')
on conflict (contact_id, group_id) do nothing;

insert into public.message_templates (id, organization_id, name, category, body) values
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Website Development — Intro', 'Website Development', 'Hi {{business_name}}!

Greetings from Arrise Digital — Partners in Progress.

We help businesses build professional websites to improve their online presence, generate enquiries, and manage customer details and inventory.

Would you be interested in exploring a website solution for your business?

Regards,
Arrise Digital'),
  ('30000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Business Website Redesign', 'Website Redesign', 'Hi {{contact_name}}, a modern, mobile-friendly website can make a big difference to how customers perceive {{business_name}} in {{city}}. At Arrise Digital we handle design, hosting, and SEO basics end to end. Shall I share a few examples?

Regards,
Arrise Digital'),
  ('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'E-commerce Website', 'E-commerce', 'Hi {{contact_name}}, is {{business_name}} taking orders online yet? We help businesses in {{city}} launch online stores with payments, delivery tracking, and WhatsApp order updates.

Regards,
Arrise Digital'),
  ('30000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Inventory Management Website', 'Inventory Management', 'Hi {{business_name}}, Arrise Digital builds inventory management systems that track products, purchases, and sales in one dashboard. Would a 15-minute demo be useful?

Regards,
Arrise Digital'),
  ('30000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Customer Management Website', 'Customer Management', 'Hi {{contact_name}}, keeping customer details scattered across WhatsApp and notebooks costs businesses precious follow-ups. Arrise Digital can set up a simple customer management website for {{business_name}}.

Regards,
Arrise Digital'),
  ('30000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Polite Follow-up', 'Follow-up', 'Hi {{contact_name}}, just following up on my earlier message about a website for {{business_name}}. No pressure at all — if the timing isn''t right, I''m happy to reconnect later.

Regards,
Arrise Digital')
on conflict (id) do nothing;

insert into public.campaigns (id, organization_id, name, group_id, template_id, status, tone, daily_limit)
values
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Website Development — Indore Wave 1', '10000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'draft', 'Friendly', 25)
on conflict (id) do nothing;

insert into public.daily_message_usage (organization_id, usage_date, sent_count, reserved_count)
values ('00000000-0000-0000-0000-000000000001', (now() at time zone 'Asia/Kolkata')::date, 0, 0)
on conflict (organization_id, usage_date) do nothing;

insert into public.whatsapp_accounts (organization_id, provider, display_name, status, capabilities)
values ('00000000-0000-0000-0000-000000000001', 'demo', 'Demo Provider (safe sandbox)', 'connected',
  '{"send":true,"deliveryStatus":true,"inboundReplies":false,"templates":true}'::jsonb)
on conflict do nothing;
