-- Generated from src/lib/seed.ts by scripts/build-supabase-seed.mjs.
-- Demo accounts all use the password: InternPortal!2026
-- Change or delete these accounts before using this seed outside a demo project.
-- The seed is idempotent and safe to re-run in a dev project.

begin;

-- 1. Role catalogue -----------------------------------------------------------
insert into public.roles (id, name, label, description, permissions)
values
  ('intern', 'intern', 'Intern', 'Owns assigned tasks, reports and their own profile details.', '["read:portal","write:own-tasks","write:own-reports"]'::jsonb),
  ('mentor', 'mentor', 'Mentor', 'Assigns and reviews intern work, gives feedback and unblocks.', '["read:portal","write:tasks","review:tasks","write:feedback"]'::jsonb),
  ('team_lead', 'team_lead', 'Team Lead', 'Defines project scope, milestones and acceptance criteria.', '["read:portal","write:projects","write:resources","review:tasks"]'::jsonb),
  ('coordinator', 'coordinator', 'Program Coordinator', 'Runs the program, people, calendar, announcements and access.', '["admin:program","write:portal","publish:announcements"]'::jsonb),
  ('hr', 'hr', 'People / HR', 'Owns onboarding, policies, compliance and exit paperwork.', '["read:portal","write:people","write:onboarding"]'::jsonb),
  ('ai_owner', 'ai_owner', 'AI Owner', 'Configures the assistant, reviews outputs and maintains guardrails.', '["read:portal","admin:ai","read:ai-audit"]'::jsonb),
  ('data_admin', 'data_admin', 'Data Administrator', 'Maintains schema, RLS, sync jobs, backups and notification delivery.', '["read:portal","admin:data","read:audit"]'::jsonb)
on conflict (id) do update set
  name = excluded.name,
  label = excluded.label,
  description = excluded.description,
  permissions = excluded.permissions;


-- 2. Demo auth accounts -------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'a651f8bf-0ed0-58eb-a903-e19997f6f54d',
    'authenticated',
    'authenticated',
    'priya.raman@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Priya Raman"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'ea672ef6-00d4-5ede-a7e3-9b013c390eec',
    'authenticated',
    'authenticated',
    'daniel.okafor@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Daniel Okafor"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '3437da46-78c7-5ad3-acf0-390ae52963a5',
    'authenticated',
    'authenticated',
    'nadia.haddad@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Nadia Haddad"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '830764ec-47f4-5787-a26c-df08cfd5e51a',
    'authenticated',
    'authenticated',
    'leah.park@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Leah Park"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '46b426f1-05ac-562b-a349-d56d81a290da',
    'authenticated',
    'authenticated',
    'sara.iyer@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Sara Iyer"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '6b1c27de-b447-5899-af13-b2230d2117a9',
    'authenticated',
    'authenticated',
    'marcus.chen@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Marcus Chen"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '73b7ec5a-b844-5c9e-aaeb-9a799d880497',
    'authenticated',
    'authenticated',
    'owen.brooks@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Owen Brooks"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '280d8661-6071-5668-ae94-9d9d42abc806',
    'authenticated',
    'authenticated',
    'meera.shah@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Meera Shah"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '91499980-7348-5e15-a635-f7c889c74888',
    'authenticated',
    'authenticated',
    'karthik.rao@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Karthik Rao"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '88a5de5f-3b9c-549e-ad44-b992ce3b2acb',
    'authenticated',
    'authenticated',
    'lena.fischer@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Lena Fischer"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22859bfc-7d31-51bb-ab4d-664329137f8c',
    'authenticated',
    'authenticated',
    'arjun.mehta@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Arjun Mehta"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '091b2a85-2170-59fc-a746-d22d9507920d',
    'authenticated',
    'authenticated',
    'emma.wilson@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Emma Wilson"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'df961f14-2943-572f-aec8-3ca1c9e6e9fa',
    'authenticated',
    'authenticated',
    'ravi.patel@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Ravi Patel"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '53a71416-9a97-54e5-a799-2b2d3ff83eb9',
    'authenticated',
    'authenticated',
    'chloe.dubois@northwind.dev',
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"name":"Chloe Dubois"}'::jsonb,
    now(),
    now(),
    '',
    '',
    '',
    ''
  )
on conflict (id) do nothing;

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
values
  (
    gen_random_uuid(),
    'a651f8bf-0ed0-58eb-a903-e19997f6f54d',
    'a651f8bf-0ed0-58eb-a903-e19997f6f54d',
    '{"sub":"a651f8bf-0ed0-58eb-a903-e19997f6f54d","email":"priya.raman@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    'ea672ef6-00d4-5ede-a7e3-9b013c390eec',
    'ea672ef6-00d4-5ede-a7e3-9b013c390eec',
    '{"sub":"ea672ef6-00d4-5ede-a7e3-9b013c390eec","email":"daniel.okafor@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '3437da46-78c7-5ad3-acf0-390ae52963a5',
    '3437da46-78c7-5ad3-acf0-390ae52963a5',
    '{"sub":"3437da46-78c7-5ad3-acf0-390ae52963a5","email":"nadia.haddad@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '830764ec-47f4-5787-a26c-df08cfd5e51a',
    '830764ec-47f4-5787-a26c-df08cfd5e51a',
    '{"sub":"830764ec-47f4-5787-a26c-df08cfd5e51a","email":"leah.park@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '46b426f1-05ac-562b-a349-d56d81a290da',
    '46b426f1-05ac-562b-a349-d56d81a290da',
    '{"sub":"46b426f1-05ac-562b-a349-d56d81a290da","email":"sara.iyer@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '6b1c27de-b447-5899-af13-b2230d2117a9',
    '6b1c27de-b447-5899-af13-b2230d2117a9',
    '{"sub":"6b1c27de-b447-5899-af13-b2230d2117a9","email":"marcus.chen@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '73b7ec5a-b844-5c9e-aaeb-9a799d880497',
    '73b7ec5a-b844-5c9e-aaeb-9a799d880497',
    '{"sub":"73b7ec5a-b844-5c9e-aaeb-9a799d880497","email":"owen.brooks@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '280d8661-6071-5668-ae94-9d9d42abc806',
    '280d8661-6071-5668-ae94-9d9d42abc806',
    '{"sub":"280d8661-6071-5668-ae94-9d9d42abc806","email":"meera.shah@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '91499980-7348-5e15-a635-f7c889c74888',
    '91499980-7348-5e15-a635-f7c889c74888',
    '{"sub":"91499980-7348-5e15-a635-f7c889c74888","email":"karthik.rao@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '88a5de5f-3b9c-549e-ad44-b992ce3b2acb',
    '88a5de5f-3b9c-549e-ad44-b992ce3b2acb',
    '{"sub":"88a5de5f-3b9c-549e-ad44-b992ce3b2acb","email":"lena.fischer@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '22859bfc-7d31-51bb-ab4d-664329137f8c',
    '22859bfc-7d31-51bb-ab4d-664329137f8c',
    '{"sub":"22859bfc-7d31-51bb-ab4d-664329137f8c","email":"arjun.mehta@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '091b2a85-2170-59fc-a746-d22d9507920d',
    '091b2a85-2170-59fc-a746-d22d9507920d',
    '{"sub":"091b2a85-2170-59fc-a746-d22d9507920d","email":"emma.wilson@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    'df961f14-2943-572f-aec8-3ca1c9e6e9fa',
    'df961f14-2943-572f-aec8-3ca1c9e6e9fa',
    '{"sub":"df961f14-2943-572f-aec8-3ca1c9e6e9fa","email":"ravi.patel@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '53a71416-9a97-54e5-a799-2b2d3ff83eb9',
    '53a71416-9a97-54e5-a799-2b2d3ff83eb9',
    '{"sub":"53a71416-9a97-54e5-a799-2b2d3ff83eb9","email":"chloe.dubois@northwind.dev"}'::jsonb::jsonb,
    'email',
    now(),
    now(),
    now()
  )
on conflict do nothing;

-- 3. Profiles and roles -------------------------------------------------------
insert into public.profiles (id, name, email, team_id, title, active, avatar_url, bio, location)
values
  ('a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Priya Raman', 'priya.raman@northwind.dev', '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid, 'Program Coordinator', true, null, 'Runs the intern program, owns the portal, calendar and access reviews.', 'Bengaluru'),
  ('ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'Daniel Okafor', 'daniel.okafor@northwind.dev', 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid, 'Platform Team Lead', true, null, 'Sets project scope and acceptance criteria for the Atlas and Relay workstreams.', 'Lagos'),
  ('3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'Nadia Haddad', 'nadia.haddad@northwind.dev', '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid, 'Data & Insights Lead', true, null, 'Owns the metrics layer and reviews every Signal deliverable.', 'Tunis'),
  ('830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Leah Park', 'leah.park@northwind.dev', '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid, 'Design Lead', true, null, 'Leads the Lumen refresh and the accessibility bar for every surface.', 'Seoul'),
  ('46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Sara Iyer', 'sara.iyer@northwind.dev', 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid, 'Engineering Mentor', true, null, 'Mentors Arjun and Emma, reviews PRs and keeps the board honest.', 'Pune'),
  ('6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'Marcus Chen', 'marcus.chen@northwind.dev', '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid, 'Data Mentor', true, null, 'Mentors Ravi on modelling, SQL and data quality.', 'Singapore'),
  ('73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'Owen Brooks', 'owen.brooks@northwind.dev', '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid, 'Design Mentor', true, null, 'Mentors Chloe on systems thinking, prototypes and critique habits.', 'Manchester'),
  ('280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'Meera Shah', 'meera.shah@northwind.dev', '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid, 'People Operations', true, null, 'Owns onboarding paperwork, policies and the exit checklist.', 'Ahmedabad'),
  ('91499980-7348-5e15-a635-f7c889c74888'::uuid, 'Karthik Rao', 'karthik.rao@northwind.dev', '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid, 'Data Administrator', true, null, 'Maintains schema, RLS, sync jobs and backups for the portal.', 'Hyderabad'),
  ('88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, 'Lena Fischer', 'lena.fischer@northwind.dev', '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid, 'AI Program Owner', true, null, 'Configures the assistant, reviews outputs and owns the guardrails.', 'Berlin'),
  ('22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'Arjun Mehta', 'arjun.mehta@northwind.dev', 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid, 'Frontend Intern', true, null, 'Frontend intern on Atlas. Loves accessible interfaces and small, sharp PRs.', 'Bengaluru'),
  ('091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Emma Wilson', 'emma.wilson@northwind.dev', 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid, 'Backend Intern', true, null, 'Backend intern split between Atlas and the Relay notification service.', 'Dublin'),
  ('df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'Ravi Patel', 'ravi.patel@northwind.dev', '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid, 'Data Intern', true, null, 'Data intern building the Signal cohort metrics with an eye on lineage.', 'Toronto'),
  ('53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'Chloe Dubois', 'chloe.dubois@northwind.dev', '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid, 'Design Intern', true, null, 'Design intern refreshing Lumen, from tokens to empty-state illustrations.', 'Paris')
on conflict (id) do update set
  name = excluded.name,
  email = excluded.email,
  title = excluded.title,
  active = excluded.active,
  bio = excluded.bio,
  location = excluded.location;


insert into public.user_roles (user_id, role)
values
  ('a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'coordinator'),
  ('ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'team_lead'),
  ('3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'team_lead'),
  ('830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'team_lead'),
  ('46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'mentor'),
  ('6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'mentor'),
  ('73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'mentor'),
  ('280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'hr'),
  ('91499980-7348-5e15-a635-f7c889c74888'::uuid, 'data_admin'),
  ('88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, 'ai_owner'),
  ('22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'intern'),
  ('091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'intern'),
  ('df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'intern'),
  ('53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'intern')
on conflict (user_id) do update set role = excluded.role;


-- 4. Teams (lead references a profile) ---------------------------------------
insert into public.teams (id, name, lead_id)
values
  ('e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid, 'Platform Engineering', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid),
  ('422acf82-737a-5dac-ab39-d238515ae8b5'::uuid, 'Data & Insights', '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid),
  ('5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid, 'Product Design', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid),
  ('5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid, 'Program Office', 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid)
on conflict (id) do update set name = excluded.name, lead_id = excluded.lead_id;


insert into public.profiles (id, team_id)
values
  ('a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid),
  ('ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid),
  ('3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid),
  ('830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid),
  ('46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid),
  ('6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid),
  ('73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid),
  ('280d8661-6071-5668-ae94-9d9d42abc806'::uuid, '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid),
  ('91499980-7348-5e15-a635-f7c889c74888'::uuid, '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid),
  ('88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, '5680c2d2-46d5-5c15-a987-9e5d740697de'::uuid),
  ('22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid),
  ('091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'e0be1f43-9e1c-5bc8-a312-c5b306313e43'::uuid),
  ('df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '422acf82-737a-5dac-ab39-d238515ae8b5'::uuid),
  ('53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '5e0fc577-9e37-5fa2-a9de-fc38738fcafb'::uuid)
on conflict (id) do update set team_id = excluded.team_id;


-- 5. Interns and skills ------------------------------------------------------
insert into public.interns (id, user_id, mentor_id, start_date, end_date, focus_area)
values
  ('59176d51-939f-550e-aa14-e4fab0819f16'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '2026-11-09'::date, '2027-01-29'::date, 'frontend'),
  ('631f2a0e-bbe2-5f54-ae96-3c61809b3541'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '2026-11-09'::date, '2027-01-29'::date, 'backend'),
  ('a69ed56f-6148-551c-a808-5cf5a2511a2f'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, '2026-11-09'::date, '2027-01-29'::date, 'data'),
  ('6ff16c54-918c-531c-ab6a-7a3df3bac925'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, '2026-11-09'::date, '2027-01-29'::date, 'design')
on conflict (id) do update set mentor_id = excluded.mentor_id, focus_area = excluded.focus_area;


insert into public.intern_skills (id, user_id, skill, level, evidence_url)
values
  ('3aa82179-f24e-54b8-af10-c3b53539d9b5'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'React', 'advanced', 'https://github.com/example/intern-portal/pull/138'),
  ('aec69329-69cf-5204-a076-1bed835d9354'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'TypeScript', 'intermediate', null),
  ('25093a87-21e5-5458-ad5c-54608bf889df'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'Supabase', 'beginner', null),
  ('20b8146f-699e-5806-aeb1-05c052be1318'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'Accessibility', 'beginner', 'https://github.com/example/intern-portal/pull/142'),
  ('529271fc-2c11-5c62-af78-414ce1e7b2f7'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Node.js', 'intermediate', null),
  ('da442778-92aa-5906-a5c9-ee95f4a84219'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'PostgreSQL', 'intermediate', null),
  ('ec9363be-3605-5ed1-ae6c-60bebf09b5dd'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Testing', 'beginner', null),
  ('a68f947a-3b2f-52e2-a128-a99f489080cc'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'SQL', 'advanced', null),
  ('12ef4ab2-e510-5659-a6c4-ce3837b95eb5'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'Python', 'intermediate', null),
  ('33ef165e-2d89-5186-a320-1ea701a41059'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'dbt', 'beginner', null),
  ('63ab3734-ef68-53dc-a84d-2cf75bc3c0b3'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'Figma', 'advanced', null),
  ('8c2fcc6a-a80f-5f21-a395-1ae29a1e716b'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'Design systems', 'intermediate', null),
  ('17acdb54-a2af-58e6-aff0-1d6ae980060a'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'Prototyping', 'intermediate', null)
on conflict (id) do update set skill = excluded.skill, level = excluded.level;


-- 6. Projects and milestones -------------------------------------------------
insert into public.projects (id, name, code, goal, scope_in, scope_out, lead_id, status)
values
  ('a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Atlas — Onboarding Hub', 'ATL', 'Turn intern onboarding into a guided, self-serve portal experience that a new cohort can complete without chasing links.', 'Onboarding checklist, policy library, first-week agenda, role-aware dashboard, People directory.', 'Payroll, HRIS integrations, native mobile app, custom email branding.', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'active'),
  ('aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Signal — Metrics Explorer', 'SIG', 'Give program leads a trusted, documented view of cohort health and delivery metrics.', 'Cohort retention, task throughput, report completeness, warehouse conventions and RLS tests.', 'Customer analytics, billing data, external client dashboards.', '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'active'),
  ('7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Lumen — Design System Refresh', 'LUM', 'Refresh the portal UI kit, raise accessibility to WCAG AA and ship reusable tokens.', 'Color, type, component states, contrast audit, empty-state illustrations, token export.', 'Marketing site, native apps, full rebrand.', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'at_risk'),
  ('a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, 'Relay — Notification Service', 'RLY', 'Centralize product notifications into a queued, retryable email pipeline with a clear audit trail.', 'Queue schema, retry policy, Resend integration, failure alerts, preference centre.', 'SMS, push notifications, marketing campaigns.', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'planning')
on conflict (id) do update set name = excluded.name, status = excluded.status, goal = excluded.goal;


insert into public.project_members (id, project_id, user_id, role)
values
  ('7eae9edd-c4f6-5416-a1bc-64be74fa1d6e'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'Lead'),
  ('39cfa142-1406-5938-a006-1654f12a854f'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Mentor'),
  ('5df10038-202a-54b9-a384-b42bdc0e3e58'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'Frontend'),
  ('7cd94577-43d2-562e-a0e1-65bfa60761cf'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Backend'),
  ('7719bfab-0f7c-52a4-a67a-62971e553446'::uuid, 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'Lead'),
  ('2596b6a0-d6dd-5e61-ac2a-4a85aff6dee4'::uuid, 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'Mentor'),
  ('d02277ed-da37-5270-aba4-675813a6b108'::uuid, 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, 'Data'),
  ('578eaacd-d727-5def-a71b-221aef9225cc'::uuid, '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Lead'),
  ('7971e45e-c810-5674-ac83-9e1a2afa60c6'::uuid, '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'Mentor'),
  ('2237dddf-0cc6-52d5-ab2b-beef64b697ae'::uuid, '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'Design'),
  ('ca77d535-36bf-5b02-a586-6a799c271d54'::uuid, 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'Lead'),
  ('d526eafa-4e19-5af4-ac3a-43866e439ded'::uuid, 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Backend'),
  ('069d7de0-fd48-5e60-a480-d582ea3533f1'::uuid, 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Mentor')
on conflict (id) do update set role = excluded.role;


insert into public.milestones (id, project_id, title, due_date, deliverable, status)
values
  ('829adfc1-8514-5b99-a69f-ea5935cda639'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Checklist + auth flows', '2026-12-10'::date, 'Working sign-in and persisted onboarding checklist, demoed live.', 'in_progress'),
  ('70551874-a998-5e69-a821-bf6f9e99865f'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Dashboard + People directory', '2027-01-08'::date, 'Role-aware dashboard, directory search and profile cards.', 'upcoming'),
  ('a65fbc7b-672c-5cfe-ac45-1110242d6241'::uuid, 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Launch & handover', '2027-01-22'::date, 'Runbook, RLS review and handover walkthrough with the program team.', 'upcoming'),
  ('8076aa8d-a27c-51d0-a1f1-29a1f300b958'::uuid, 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Source schema mapped', '2026-12-04'::date, 'Reviewed schema map and metric definitions.', 'in_progress'),
  ('f1ec42db-4fec-50be-aa07-d42fb83e0b44'::uuid, 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Explorer v1', '2027-01-12'::date, 'Cohort retention and task throughput views with tests.', 'upcoming'),
  ('45911941-3020-52a5-a0fb-202f6cec04e0'::uuid, '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Contrast audit report', '2026-12-09'::date, 'Annotated audit of every dashboard surface with fixes.', 'in_progress'),
  ('e64c4568-76cc-5bff-a870-b987b5501707'::uuid, '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Component kit v1', '2027-01-15'::date, 'Token export, component library and usage docs.', 'upcoming'),
  ('1968278d-6d26-5a4a-a99f-2287db471a1d'::uuid, 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, 'Queue + worker spike', '2026-12-18'::date, 'Working queue and worker proof of concept with failure handling.', 'upcoming')
on conflict (id) do update set status = excluded.status, due_date = excluded.due_date;


-- 7. Tasks -------------------------------------------------------------------
insert into public.tasks (id, project_id, title, description, assignee_id, mentor_id, priority, status, due_date, deliverable, definition_of_done, ai_flags, blocked_reason, blocker_owner_id, created_at, updated_at)
values
  ('INT-101', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Build onboarding checklist component', 'Render the checklist from `onboarding_checklists`, persist completion, and show phase progress. The component should be reused on the onboarding page and dashboard.', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P1', 'In Progress', '2026-12-04'::date, 'Pull request #142', 'Steps render from the database; toggling persists; progress recalculates; keyboard accessible; unit test for progress helper.', '[{"kind":"risk","severity":"medium","message":"No linked updates in 4 days — due date is at risk."}]'::jsonb, null, null, '2026-11-17T09:15:00.000Z'::timestamptz, '2026-11-26T16:40:00.000Z'::timestamptz),
  ('INT-102', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Wire Supabase magic-link sign in', 'Connect the login page to Supabase Auth magic links, load the profile and role, and redirect signed-out users.', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P1', 'To Do', '2026-12-08'::date, 'Pull request + auth notes', 'Magic link signs in; role loads from `user_roles`; signed-out redirect works; session expiry handled.', '[{"kind":"criteria","severity":"low","message":"Acceptance criteria do not mention expired sessions."}]'::jsonb, null, null, '2026-11-18T10:00:00.000Z'::timestamptz, '2026-11-24T11:05:00.000Z'::timestamptz),
  ('INT-103', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Subscribe task board to Realtime updates', 'Add a Supabase Realtime subscription so task moves appear on every open board without a refresh.', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P1', 'In Progress', '2026-12-05'::date, 'Pull request #145', 'Changes appear in under 2 seconds; channel unsubscribes on unmount; reconnect handled.', '[]'::jsonb, null, null, '2026-11-18T10:10:00.000Z'::timestamptz, '2026-11-28T09:20:00.000Z'::timestamptz),
  ('INT-104', 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Map metrics source schema', 'Document every table and column feeding the cohort metrics, note nullability and ownership.', 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'P1', 'In Review', '2026-12-03'::date, 'schema-map.md', 'Every metric column mapped; nulls documented; reviewed by Nadia; linked from project brief.', '[{"kind":"risk","severity":"high","message":"Warehouse access still pending — escalate if not unblocked today."}]'::jsonb, null, null, '2026-11-16T08:30:00.000Z'::timestamptz, '2026-11-29T15:10:00.000Z'::timestamptz),
  ('INT-105', '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Audit dashboard color contrast', 'Audit every dashboard surface for WCAG AA contrast and annotate issues in Figma by component.', '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'P1', 'In Review', '2026-12-02'::date, 'Figma annotations + audit summary', 'All text ≥ 4.5:1; non-text ≥ 3:1; issues tagged by component; summary linked in Lumen brief.', '[]'::jsonb, null, null, '2026-11-17T09:00:00.000Z'::timestamptz, '2026-11-29T12:00:00.000Z'::timestamptz),
  ('INT-106', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Add empty states to People page', 'Design and implement empty, loading and error states for the directory with clear next actions.', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P2', 'Done', '2026-11-27'::date, 'Pull request #138', 'Empty, loading and error states verified; copy reviewed; no layout shift.', '[]'::jsonb, null, null, '2026-11-13T09:00:00.000Z'::timestamptz, '2026-11-27T17:25:00.000Z'::timestamptz),
  ('INT-107', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Build notification preferences UI', 'Let members choose non-critical notification types, digest frequency and quiet hours. Critical types stay locked on.', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P2', 'To Do', '2026-12-11'::date, 'Pull request + screenshots', 'Critical types locked on; quiet hours saved; copy reviewed; accessible toggles.', '[{"kind":"criteria","severity":"low","message":"Definition of done has no copy review step."}]'::jsonb, null, null, '2026-11-20T10:30:00.000Z'::timestamptz, '2026-11-25T14:10:00.000Z'::timestamptz),
  ('INT-108', 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, 'Design email queue retry policy', 'Write the ADR for queued email retries: attempt limits, backoff, deduplication and failure alerts.', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'P2', 'Backlog', '2026-12-18'::date, 'ADR-004', 'Max 3 attempts; exponential backoff; dedupe on notification id; failure alert surfaced in /admin.', '[]'::jsonb, null, null, '2026-11-21T10:00:00.000Z'::timestamptz, '2026-11-21T10:00:00.000Z'::timestamptz),
  ('INT-109', 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Build cohort retention query', 'Create the dbt model for weekly cohort retention and validate it against the manual spreadsheet.', 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'P1', 'To Do', '2026-12-09'::date, 'dbt model + tests', 'Matches manual numbers; documented; uniqueness test added; reviewed by Nadia.', '[]'::jsonb, null, null, '2026-11-19T09:00:00.000Z'::timestamptz, '2026-11-26T10:00:00.000Z'::timestamptz),
  ('INT-110', '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Design empty-state illustration kit', 'Create four empty-state illustrations for the portal, exported for light and dark surfaces.', '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'P2', 'In Progress', '2026-12-12'::date, 'Figma link + SVG export', 'Four states covered; light and dark variants; exported SVGs; usage notes.', '[]'::jsonb, null, null, '2026-11-20T09:00:00.000Z'::timestamptz, '2026-11-28T13:45:00.000Z'::timestamptz),
  ('INT-111', 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Document warehouse conventions', 'Capture naming, partitioning and ownership conventions for the analytics warehouse.', 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'P3', 'Done', '2026-11-25'::date, 'Notion doc', 'Naming, partitions and ownership documented; reviewed by Marcus; linked from Signal brief.', '[]'::jsonb, null, null, '2026-11-12T12:00:00.000Z'::timestamptz, '2026-11-25T16:00:00.000Z'::timestamptz),
  ('INT-112', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Fix keyboard navigation on task board', 'Make the kanban board fully keyboard operable, including a non-drag fallback for moving cards.', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P0', 'Blocked', '2026-12-02'::date, 'Pull request + accessibility notes', 'Logical tab order; keyboard move fallback; screen reader labels; verified with NVDA.', '[{"kind":"dependency","severity":"high","message":"Waiting on Lumen focus-ring tokens before the final review."}]'::jsonb, 'Needs Lumen focus-ring tokens v0.9 before visual review.', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, '2026-11-21T09:00:00.000Z'::timestamptz, '2026-11-29T09:30:00.000Z'::timestamptz),
  ('INT-113', '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Prototype onboarding illustrations', 'Sketch three directions for the onboarding welcome illustration and present them at critique.', '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'P3', 'Backlog', '2026-12-19'::date, 'Figma concepts', 'Three concepts reviewed by Leah; one direction selected.', '[{"kind":"priority","severity":"low","message":"Lower impact than the contrast audit — consider sequencing later."}]'::jsonb, null, null, '2026-11-22T09:00:00.000Z'::timestamptz, '2026-11-22T09:00:00.000Z'::timestamptz),
  ('INT-114', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Add role-based empty states to admin', 'Explain permission-denied states in /admin so members know who can grant access.', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P2', 'Backlog', '2026-12-16'::date, 'Pull request', 'Permission-denied views explain the next step and link to the access matrix.', '[]'::jsonb, null, null, '2026-11-23T09:00:00.000Z'::timestamptz, '2026-11-23T09:00:00.000Z'::timestamptz),
  ('INT-115', 'a6c9bb46-0492-5bae-a8fa-04eb2ab8ee60'::uuid, 'Spike Resend webhook handling', 'Test bounce and complaint webhooks from Resend and record payloads for the notification log.', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'P1', 'To Do', '2026-12-15'::date, 'Spike notes + payload samples', 'Bounce and complaint events stored in notification_log; replay tested.', '[]'::jsonb, null, null, '2026-11-24T10:00:00.000Z'::timestamptz, '2026-11-27T10:00:00.000Z'::timestamptz),
  ('INT-116', 'aeea0c4e-d4ac-553b-a2f7-1cf19802aca8'::uuid, 'Validate RLS on metrics tables', 'Write negative tests proving one intern cannot read another intern’s private reports or tasks.', 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'P1', 'Blocked', '2026-12-02'::date, 'RLS test suite', 'Cross-intern reads blocked; policies tested; results recorded in /admin access review.', '[{"kind":"risk","severity":"high","message":"Blocked by the production key rotation window."}]'::jsonb, 'Production key rotation scheduled for Dec 2.', '91499980-7348-5e15-a635-f7c889c74888'::uuid, '2026-11-24T11:00:00.000Z'::timestamptz, '2026-11-29T10:15:00.000Z'::timestamptz),
  ('INT-117', 'a7191108-2aec-5099-a7bd-5698e111d052'::uuid, 'Write onboarding copy review checklist', 'Create a short checklist for reviewing onboarding copy: tone, clarity, source links and translation readiness.', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'P2', 'In Review', '2026-12-06'::date, 'docs/copy-review.md', 'Checklist covers tone, clarity, source links and reading level; reviewed by Priya.', '[]'::jsonb, null, null, '2026-11-25T09:00:00.000Z'::timestamptz, '2026-11-28T17:00:00.000Z'::timestamptz),
  ('INT-118', '7f7defe7-6b23-57be-aa17-63ff81752ee4'::uuid, 'Publish Lumen tokens v0.9', 'Export the focus, color, spacing and type tokens and publish a changelog for consuming teams.', '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'P1', 'In Progress', '2026-12-08'::date, 'tokens.json + changelog', 'Tokens exported; changelog published; Atlas consumes the focus ring tokens.', '[]'::jsonb, null, null, '2026-11-25T10:00:00.000Z'::timestamptz, '2026-11-29T11:30:00.000Z'::timestamptz)
on conflict (id) do update set
  title = excluded.title,
  status = excluded.status,
  priority = excluded.priority,
  due_date = excluded.due_date,
  ai_flags = excluded.ai_flags;


insert into public.task_dependencies (id, task_id, depends_on_task_id)
values
  ('4efa9ed1-ec75-58b2-a880-1060c3b4df8e'::uuid, 'INT-112', 'INT-118'),
  ('5821e7bb-8955-545f-a12b-16f643858b69'::uuid, 'INT-109', 'INT-104'),
  ('14e03f94-ed8f-56b4-a1c6-f2eb4eb28cd1'::uuid, 'INT-103', 'INT-102'),
  ('78a04584-c5c5-53e8-a22c-4db77d121c68'::uuid, 'INT-107', 'INT-103')
on conflict (id) do update set task_id = excluded.task_id, depends_on_task_id = excluded.depends_on_task_id;


insert into public.task_comments (id, task_id, user_id, body, created_at)
values
  ('2ad0ecc7-b5e9-582f-aa06-09935e194c25'::uuid, 'INT-101', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Progress looks good. Please add the keyboard test before you request review — the board is our showcase page.', '2026-11-27T10:12:00.000Z'::timestamptz),
  ('4f610632-bf2d-56f5-a13b-0ab8996d1ce5'::uuid, 'INT-101', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'Added the progress helper test. Keyboard test is next; waiting on the final checklist copy from Priya.', '2026-11-28T08:20:00.000Z'::timestamptz),
  ('f372630f-b718-5c97-aef9-bcd5dc3e3620'::uuid, 'INT-112', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Focus-ring tokens land in v0.9 on Dec 5. I’ll comment here when the export is ready.', '2026-11-29T09:42:00.000Z'::timestamptz),
  ('43bf25a2-bbb7-5b6b-a527-c30a3f14a5ad'::uuid, 'INT-104', '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'Schema map is solid. One gap: define what “active intern” means for retention weeks.', '2026-11-29T15:05:00.000Z'::timestamptz),
  ('fe8e187d-68da-578c-a645-a55069e98b40'::uuid, 'INT-105', '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'Ready for your review, Chloe. Please include dark-mode surfaces in the summary.', '2026-11-29T12:30:00.000Z'::timestamptz)
on conflict (id) do nothing;


-- 8. Calendar, resources, onboarding and policies ----------------------------
insert into public.events (id, title, type, start_at, end_at, owner_id, location, description)
values
  ('1672eabe-702c-5434-aa0c-27a03e8e2247'::uuid, 'Platform standup', 'standup', '2026-12-01T09:30:00'::timestamptz, '2026-12-01T09:40:00'::timestamptz, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Meet · platform-standup', 'Ten minutes. Blockers go on the board, not in the meeting.'),
  ('e615acc6-23dd-5709-a0d3-c5bf647faa84'::uuid, '1:1 — Arjun × Sara', 'one_on_one', '2026-12-01T15:00:00'::timestamptz, '2026-12-01T15:30:00'::timestamptz, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Meet · sara-arjun', 'Weekly progress, blockers, and one thing to learn next.'),
  ('2804333d-6d46-552f-a412-202329d1b10b'::uuid, 'Platform standup', 'standup', '2026-12-02T09:30:00'::timestamptz, '2026-12-02T09:40:00'::timestamptz, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Meet · platform-standup', null),
  ('23b34d34-768d-5f3a-ac45-9fb610540bea'::uuid, '1:1 — Ravi × Marcus', 'one_on_one', '2026-12-02T14:00:00'::timestamptz, '2026-12-02T14:30:00'::timestamptz, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'Meet · marcus-ravi', null),
  ('d76c8638-568d-5242-aeed-7bee56ccb07e'::uuid, 'Platform standup', 'standup', '2026-12-03T09:30:00'::timestamptz, '2026-12-03T09:40:00'::timestamptz, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Meet · platform-standup', null),
  ('3025c36a-368e-5b50-a589-4670f852bc55'::uuid, '1:1 — Chloe × Owen', 'one_on_one', '2026-12-03T11:00:00'::timestamptz, '2026-12-03T11:30:00'::timestamptz, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'Meet · owen-chloe', null),
  ('0039a6a4-ba7f-5c8b-a77b-a574d3f9a200'::uuid, 'Platform standup', 'standup', '2026-12-04T09:30:00'::timestamptz, '2026-12-04T09:40:00'::timestamptz, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Meet · platform-standup', null),
  ('e73519bc-de1b-5894-a3ac-064be1da02ef'::uuid, 'Weekly board review', 'review', '2026-12-04T16:00:00'::timestamptz, '2026-12-04T16:45:00'::timestamptz, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Meet · board-review', 'Re-prioritize, adjust dates, and escalate anything overdue.'),
  ('da788bb5-f2c0-545b-ac85-bfcfd0d3ab53'::uuid, 'Atlas milestone 1 demo', 'demo', '2026-12-10T14:00:00'::timestamptz, '2026-12-10T14:45:00'::timestamptz, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'Meet · atlas-demo', 'Checklist and auth flows. Bring a working build and demo notes.'),
  ('a8e1ce8b-75d4-523e-a797-61fb6c25e916'::uuid, 'Design critique', 'workshop', '2026-12-15T13:00:00'::timestamptz, '2026-12-15T14:00:00'::timestamptz, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Meet · design-critique', 'Lumen tokens and empty-state illustrations. Bring questions, not finished work.'),
  ('5b486287-5f37-547d-adf4-a41f66ca59a9'::uuid, 'Midpoint review', 'review', '2026-12-18T10:00:00'::timestamptz, '2026-12-18T11:00:00'::timestamptz, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Meet · midpoint-review', 'Structured feedback, goals for the second half, and support needs.'),
  ('89272fc2-7638-5b5c-afed-56c91e45093c'::uuid, 'Winter break begins', 'holiday', '2026-12-24T12:00:00'::timestamptz, null, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'Office closed', 'The portal queue pauses email delivery until Jan 4.'),
  ('641c0881-4c06-5ce4-afe0-499bcbf29298'::uuid, 'AI office hours', 'workshop', '2026-11-30T15:30:00'::timestamptz, '2026-11-30T16:15:00'::timestamptz, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, 'Meet · ai-office-hours', 'Bring a prompt that failed. We will debug sources and guardrails together.'),
  ('4af95ff0-c335-574a-aa3d-8b707e05462b'::uuid, 'Onboarding day', 'onboarding', '2026-11-09T09:00:00'::timestamptz, '2026-11-09T16:00:00'::timestamptz, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'HQ · Training room', 'Welcome, accounts, policies, team intros and the first task preview.'),
  ('4922769d-7e87-5045-a57d-c1ff7b0e629b'::uuid, 'Signal milestone 1 review', 'review', '2026-12-04T11:00:00'::timestamptz, '2026-12-04T11:45:00'::timestamptz, '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, 'Meet · signal-review', null),
  ('7a2ce444-cee0-531d-a5c4-69a80d0bdcdd'::uuid, 'Lumen contrast audit review', 'review', '2026-12-09T15:00:00'::timestamptz, '2026-12-09T15:45:00'::timestamptz, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Meet · lumen-review', null)
on conflict (id) do update set title = excluded.title, start_at = excluded.start_at;


insert into public.resources (id, title, type, url_or_body, owner_id, approved, tags, updated_at)
values
  ('3bff6fce-bfde-595e-a07b-324c905065cf'::uuid, 'Engineering style guide', 'doc', 'Our defaults:

1. Prefer small pull requests under 400 lines.
2. Every fix ships with a test, or a note explaining why a test is not possible.
3. Write commit messages in the imperative mood.
4. Name branches `int/<task-id>-<short-slug>`.
5. Ask for review early; drafts are welcome.

Accessibility bar: keyboard operable, visible focus, labelled controls, 4.5:1 text contrast.', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, true, array['code', 'frontend', 'review']::text[], '2026-11-12T10:00:00.000Z'::timestamptz),
  ('b7037060-0be2-5dd8-a8ab-3d7935e686c8'::uuid, 'Local development setup', 'guide', '1. Install Node.js 20+ and Git.
2. Clone the portal repository and run `npm install`.
3. Copy `.env.example` to `.env` and add your Supabase URL and anon key.
4. Run `npm run dev` and open http://127.0.0.1:5173.
5. Run `npm run typecheck` before opening a PR.

Troubleshooting: if Vite cannot find a module, delete node_modules and reinstall. If auth fails, confirm your email is in `profiles` and you have a row in `user_roles`.', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, true, array['setup', 'tooling']::text[], '2026-11-14T09:00:00.000Z'::timestamptz),
  ('891bee23-edf0-5f1d-a7b0-6004b8795655'::uuid, 'Supabase RLS playbook', 'doc', 'Enable RLS on every table in `public`. Start from deny-all, then add explicit policies.

Guidelines:
- Use `auth.uid()` and a `current_role()` helper, never trust client-supplied roles.
- Test negative cases: another intern must not read private reports or feedback.
- Keep `audit_log`, `ai_outputs` and `sync_status` restricted to Coordinator, AI Owner and Data Administrator.
- Never ship the service role key to the browser.', '91499980-7348-5e15-a635-f7c889c74888'::uuid, true, array['supabase', 'security', 'rls']::text[], '2026-11-18T11:00:00.000Z'::timestamptz),
  ('ff874fc8-fc6a-57e1-a0dc-16fccad29758'::uuid, 'Demo day checklist', 'guide', 'Before the demo:
- Working build on the demo branch.
- Three-minute script: problem, demo, next step.
- One known limitation stated honestly.
- Screenshots ready as a backup.

After the demo:
- Add feedback to the project record.
- Convert follow-ups into tasks with owners.
- Update the milestone status.', 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, true, array['demo', 'review']::text[], '2026-11-20T12:00:00.000Z'::timestamptz),
  ('6f24982c-37ec-5d1e-a0ec-49b2378aa598'::uuid, 'Intern handbook 2026', 'doc', 'Working hours: core hours are 10:00–16:00 in your local time. Log hours weekly in your report.

Communication: post blockers in the task comments first; tag your mentor if you need a decision within four hours.

Feedback: weekly 1:1 feedback is private by default. Share goals with your mentor. Midpoint feedback is structured and stored in the portal.

Time off: message HR and your mentor, then mark affected tasks as Blocked with an owner.', '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, true, array['handbook', 'culture']::text[], '2026-11-10T08:00:00.000Z'::timestamptz),
  ('8dc54892-893a-5aa1-a60b-0f509ac12d7e'::uuid, 'Brand asset library', 'link', 'https://brand.example.com/northwind', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, true, array['design', 'assets']::text[], '2026-11-11T10:00:00.000Z'::timestamptz),
  ('33fa37e0-3ab2-5f98-a23c-c572372686a3'::uuid, 'Portal repository', 'repo', 'https://github.com/example/intern-portal', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, true, array['code', 'git']::text[], '2026-11-13T10:00:00.000Z'::timestamptz),
  ('0a7a6131-bb1e-584f-ac8a-f49515f9faa0'::uuid, 'Accessibility testing toolkit', 'link', 'https://www.a11yproject.com/checklist/', '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, true, array['accessibility', 'design', 'testing']::text[], '2026-11-29T09:00:00.000Z'::timestamptz),
  ('c545d50b-9afe-597c-afc2-fa2cfce06bbc'::uuid, 'Draft AI usage policy v2', 'doc', 'Draft update to the AI usage policy. Adds a review requirement for any AI output that changes a record and clarifies the wrong-answer reporting path.', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, false, array['ai', 'policy', 'draft']::text[], '2026-11-28T16:00:00.000Z'::timestamptz),
  ('f0d01b43-f440-5f67-a99a-f4f9b140cd0c'::uuid, 'Legacy deploy runbook', 'guide', 'Legacy deployment steps for the previous portal. Kept for reference until the new pipeline is signed off.', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, false, array['deploy', 'legacy']::text[], '2026-11-05T10:00:00.000Z'::timestamptz)
on conflict (id) do update set title = excluded.title, approved = excluded.approved;


insert into public.faqs (id, question, answer, approved, owner_id)
values
  ('4b9450e6-7109-5969-a401-f5b2c07b7ba0'::uuid, 'Where do I find my mentor and team?', 'Open People and use the “Interns” filter. Your card shows your mentor, focus area and team. Your mentor is also listed on every task assigned to you.', true, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid),
  ('50790ea7-6db4-5529-ada6-8fdc87c713df'::uuid, 'How do I request access to a tool?', 'Ask in the task comments and tag your mentor. If access is blocking a P0 or P1 task, set the task to Blocked and name the person who can unblock it. HR handles account requests during onboarding.', true, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid),
  ('1b0661c6-f3f4-5a02-aa25-9c0d660c8b01'::uuid, 'What should I do if I am blocked?', 'Move the task to Blocked, write the reason, and choose an owner who can unblock it. Post the blocker in the task comments and mention it at standup. Do not sit on a blocker for more than half a day.', true, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid),
  ('fc39eafb-b214-5545-a956-c576522844ad'::uuid, 'How do I log hours?', 'Complete your weekly report by Friday and include total hours for the week. Hours are used for program health, not surveillance. Round to the nearest half hour.', true, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid),
  ('83a5e74b-51d4-5eef-a0a8-92069a03a774'::uuid, 'Can I use AI to draft my weekly report?', 'Yes. Use the AI Assistant or the “Draft with AI” button on Reports. The draft is advisory: review it, correct it and record who reviewed it before submitting. Never paste secrets or private feedback into a prompt.', true, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid),
  ('39c0d688-6bce-57cc-a934-4d8755f7d3c3'::uuid, 'How do I claim a task from the backlog?', 'Backlog tasks are not assigned yet. Ask your mentor in standup or in the task comments; mentors own assignment so priority stays balanced across the cohort.', false, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid)
on conflict (id) do update set question = excluded.question, approved = excluded.approved;


insert into public.onboarding_checklists (id, batch_id, phase, step, owner_id, done, due_date, position)
values
  ('0810507d-e143-5cf1-ad9a-46bf80d62efe'::uuid, 'batch-2026b', 'Before day 1', 'Send welcome note with start date, first-day agenda and contact list', '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, true, '2026-11-06'::date, 1),
  ('c412254b-8154-5fa6-a1ff-9b0f2651ed6b'::uuid, 'batch-2026b', 'Before day 1', 'Create email, GitHub, Figma and Supabase accounts', '91499980-7348-5e15-a635-f7c889c74888'::uuid, true, '2026-11-06'::date, 2),
  ('8d0db191-a286-5702-a0db-4c621877a556'::uuid, 'batch-2026b', 'Before day 1', 'Prepare equipment and ship access card', '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, true, '2026-11-06'::date, 3),
  ('802cb3c1-ed8b-5fef-a143-2cbb3bd7bd19'::uuid, 'batch-2026b', 'Week 1', 'Complete profile, skills and emergency contact details', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, true, '2026-11-10'::date, 4),
  ('03097d20-d952-5821-afd8-a51a49738446'::uuid, 'batch-2026b', 'Week 1', 'Read the handbook and sign the code of conduct', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, true, '2026-11-11'::date, 5),
  ('110719da-756e-5ae4-a8c8-b90f1dd4c9bf'::uuid, 'batch-2026b', 'Week 1', 'Set up the local dev environment and open a first PR', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, true, '2026-11-13'::date, 6),
  ('75d3d0f6-f510-56ce-a53e-502bddb43f8c'::uuid, 'batch-2026b', 'Week 1', 'Meet the mentor, team lead and program coordinator', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, true, '2026-11-13'::date, 7),
  ('c01862ec-3e86-57f9-ac4c-c6edaf9a4b75'::uuid, 'batch-2026b', 'Week 1', 'Tour the AI assistant and read the guardrails', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, true, '2026-11-14'::date, 8),
  ('0c30dbbe-cabb-5ae4-a4ff-541b7b263db8'::uuid, 'batch-2026b', 'Weeks 2–4', 'Claim a first small task and ship it to review', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, true, '2026-11-21'::date, 9),
  ('af5cc6e8-3eea-574c-a3ca-8fdbdddff934'::uuid, 'batch-2026b', 'Weeks 2–4', 'Submit the first weekly report with hours logged', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, false, '2026-12-04'::date, 10),
  ('f281139f-9da7-50e6-ad59-70dfe0e876ba'::uuid, 'batch-2026b', 'Weeks 2–4', 'Present at a milestone demo and collect feedback', 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, false, '2026-12-10'::date, 11),
  ('4ac84c40-c516-51ab-add4-2cdc74ce7ce0'::uuid, 'batch-2026b', 'Weeks 2–4', 'Complete the midpoint review and set a second-half goal', 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, false, '2026-12-18'::date, 12),
  ('6dee5f15-c627-533c-af0d-f49832113076'::uuid, 'batch-2026b', 'Final week', 'Write the handover doc and record a short walkthrough', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, false, '2027-01-22'::date, 13),
  ('c76cbba0-f4ef-51ea-a7b6-ac684689cc55'::uuid, 'batch-2026b', 'Final week', 'Complete the exit checklist, revoke AI access and archive rows', '91499980-7348-5e15-a635-f7c889c74888'::uuid, false, '2027-01-29'::date, 14)
on conflict (id) do update set done = excluded.done, due_date = excluded.due_date;


insert into public.policies (id, title, body, version, approved, owner_id)
values
  ('254ac7cb-ef4f-55dc-ab29-298d14a40db5'::uuid, 'AI use policy', 'AI is a drafting and retrieval aid, not a decision maker.

Allowed: summarising approved docs, drafting reports from your own work, suggesting task breakdowns, finding resources with source links.

Not allowed: pasting credentials, personal data or confidential client information into prompts; publishing AI output without review; using AI to evaluate another intern.

Every AI output must be labelled and, where it changes a record, reviewed by a human. Report wrong answers to the AI Owner. The assistant only reads tables your role can already access.', '1.2', true, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid),
  ('9fb1ec27-f55b-536b-a355-edf919c579aa'::uuid, 'Code of conduct', 'Be direct, be kind, assume good intent. Feedback is about the work, never the person.

Harassment, discrimination and retaliation are not tolerated. Raise concerns with HR or the Program Coordinator; reports are handled confidentially.

Ask for help early. A blocker raised on day one is a normal part of learning; a blocker hidden for a week is a delivery risk.', '2.0', true, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid),
  ('02287fd3-2e04-5d7e-a0c8-63ce0d4d9b3f'::uuid, 'Data handling policy', 'Use only the data you need for the task. Do not copy production data into local files, notebooks or prompts.

Deliverables that contain internal data use signed URLs and a short expiry. Approved resources are public inside the program; deliverables are not.

If you suspect data exposure, tell the Data Administrator immediately. Do not attempt to clean it up silently.', '1.1', true, '91499980-7348-5e15-a635-f7c889c74888'::uuid),
  ('f2a8bc4b-99b3-567a-a386-6cbdfe983042'::uuid, 'Hours, time off & quiet hours', 'Core hours are 10:00–16:00 local time. Log hours weekly; round to the nearest half hour.

Notification quiet hours default to 19:00–08:00. Critical notifications (assignment, review, blocker, overdue) are always delivered, but respect quiet hours by sending the next morning.

For time off, message HR and your mentor, then mark affected tasks Blocked with a named owner.', '1.0', true, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid)
on conflict (id) do update set title = excluded.title, body = excluded.body, version = excluded.version;


-- 9. Reports, notes, feedback and announcements ------------------------------
insert into public.reports (id, user_id, week_of, done, in_progress, next_week, blockers, hours, ai_draft_reviewed_by, status, created_at, updated_at)
values
  ('8d5847ef-7284-5e18-af8d-da6874af8918'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '2026-11-23'::date, '• Shipped empty, loading and error states for the People page (#138).
• Added progress helper tests for the onboarding checklist.
• Fixed three small type errors in the auth flow.', '• Onboarding checklist component (#142).
• Keyboard navigation fix, waiting on Lumen focus-ring tokens.', '• Finish checklist component and demo it at the Atlas milestone.
• Start magic-link sign in.
• Add keyboard tests for the task board.', '• Keyboard fix blocked on Lumen tokens v0.9 (owner: Leah).
• Need final checklist copy from Priya by Dec 2.', 38, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'reviewed', '2026-11-27T17:00:00.000Z'::timestamptz, '2026-11-27T17:00:00.000Z'::timestamptz),
  ('d8d04cc4-114d-5422-af55-3b4b1d7ace83'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '2026-11-16'::date, '• Completed the People directory profile card and responsive layout.
• Paired with Emma on the Realtime subscription setup.
• Read the RLS playbook and wrote notes.', '• Empty-state polish for the directory.', '• Ship empty states.
• Begin the onboarding checklist component.', '• None this week.', 36, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'reviewed', '2026-11-20T17:00:00.000Z'::timestamptz, '2026-11-20T17:00:00.000Z'::timestamptz),
  ('f5395e81-1092-5fd6-a18d-50f2e6791ab9'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '2026-11-23'::date, '• Wired the task board subscription spike and documented reconnect behaviour.
• Added 6 unit tests around the queue retry helper.
• Reviewed Emma’s own PR with Sara.', '• Realtime subscription cleanup (#145).
• Notification preferences form design.', '• Finish Realtime cleanup and ship.
• Start the preferences UI.
• Spike Resend webhooks.', '• Need a staging Resend API key to test webhook signatures (owner: Karthik).', 40, null, 'submitted', '2026-11-28T16:30:00.000Z'::timestamptz, '2026-11-28T16:30:00.000Z'::timestamptz),
  ('71b65ce5-aad1-5a9b-ac40-29b22eff0291'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '2026-11-23'::date, '• Delivered the warehouse conventions doc.
• Mapped 32 of 37 metric columns in schema-map.md.
• Recorded three open questions for Nadia.', '• Finishing the schema map and adding nullability notes.
• Sketching the retention query.', '• Submit schema map for review.
• Build the first retention query draft.', '• Warehouse read access still pending; using a sample export for now (owner: Karthik).', 39, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'reviewed', '2026-11-27T18:00:00.000Z'::timestamptz, '2026-11-27T18:00:00.000Z'::timestamptz),
  ('b6a40961-0ad5-5d10-ab19-6acab17cce53'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '2026-11-23'::date, '• Completed the first pass of the contrast audit across 14 dashboard surfaces.
• Exported the first three empty-state illustrations.
• Ran a mini critique with Owen.', '• Annotating contrast issues by component.
• Lumen tokens v0.9 export.', '• Present the audit at the Lumen review.
• Publish tokens v0.9 and notify Atlas.', '• Dark-mode component samples are missing from the legacy library (owner: Leah).', 37, null, 'submitted', '2026-11-29T10:00:00.000Z'::timestamptz, '2026-11-29T10:00:00.000Z'::timestamptz)
on conflict (id) do update set status = excluded.status, updated_at = excluded.updated_at;


insert into public.meeting_notes (id, date, title, attendees, discussion, decisions, action_items, ai_summary_confirmed_by, created_by, created_at)
values
  ('65a55b50-128b-5630-aa0b-09a23b0825d5'::uuid, '2026-11-25'::date, '1:1 — Arjun × Sara', array['22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid]::uuid[], 'Reviewed the People page feedback. Arjun is moving faster than expected on UI but wants more confidence in SQL. Discussed the keyboard fix and the dependency on Lumen tokens. Agreed to pair on RLS next week.', 'Prioritise the checklist and keyboard fix before taking new work. Book a 45-minute RLS pairing session.', 'Arjun — add keyboard tests by Dec 1.
Sara — ask Leah for the token export date by Nov 27.
Arjun — draft the report by Friday.', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '2026-11-25T16:00:00.000Z'::timestamptz),
  ('1989180f-f51c-5c36-a889-bbee8bc99127'::uuid, '2026-11-27'::date, 'Platform standup notes', array['46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid]::uuid[], 'Emma reported reconnect flakiness in the Realtime spike. Daniel asked for the queue ADR before the Relay kickoff. Arjun flagged the focus-ring dependency again.', 'Realtime cleanup is the only priority for Emma this week. Relay stays in planning until ADR-004 is reviewed.', 'Emma — reproduce reconnect issue by Nov 30.
Daniel — review ADR-004 by Dec 4.
Leah — confirm token date.', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '2026-11-27T09:45:00.000Z'::timestamptz),
  ('304b531e-2743-53d2-aff7-4940a64895e4'::uuid, '2026-11-24'::date, 'Design critique', array['53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid]::uuid[], 'Reviewed the first contrast audit pass. Chloe surfaced several muted-text failures. Owen pushed for component-level fixes rather than one-off patches.', 'Fix tokens first, then components. Dark-mode samples are in scope for milestone 1.', 'Chloe — annotate by component by Dec 1.
Leah — send dark-mode samples by Nov 26.
Owen — review the annotation structure.', null, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, '2026-11-24T14:15:00.000Z'::timestamptz)
on conflict (id) do nothing;


insert into public.feedback (id, user_id, from_user_id, period, strengths, improvements, support, goal, visibility, created_at)
values
  ('4162383c-786c-5027-ada0-e0b5c9a5655f'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Week 3', 'Ships small, reviewable PRs and takes feedback without defensiveness. The People empty states were thoughtful and needed no rework.', 'Surface blockers earlier. The keyboard fix sat for two days before being marked Blocked.', 'Pairing on RLS, plus a written checklist for accessibility review.', 'Own one accessibility-focused task end to end before the midpoint review.', 'shared', '2026-11-27T17:30:00.000Z'::timestamptz),
  ('ec74a4ea-02b2-5e4d-a443-0d79f1147951'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, 'Week 3', 'Excellent documentation discipline. The warehouse conventions doc is already being used by two other teams.', 'Ask for access earlier instead of working around missing data for a week.', 'Intro to the warehouse owner and a standing 15-minute access check.', 'Ship the schema map and one retention query before the midpoint review.', 'private', '2026-11-27T19:00:00.000Z'::timestamptz),
  ('b82c123f-a803-5acc-a319-efd960d49916'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, 'Week 2', 'Strong critique instincts and a clear visual point of view. The audit is well organised.', 'Timebox exploration; the first pass took longer than the milestone allowed.', 'A template for audit annotations and a weekly 20-minute critique.', 'Publish tokens v0.9 and present the audit at the Lumen review.', 'shared', '2026-11-21T15:00:00.000Z'::timestamptz),
  ('51de41eb-07b0-52e2-a52b-39bfae8de780'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'Week 2', 'Careful with failure modes; the retry helper tests caught a real bug in deduplication.', 'Write the ADR before the spike, not after.', 'Review of ADR-004 and a staging email key.', 'Own the Realtime subscription and the preferences UI before midpoint.', 'private', '2026-11-20T16:00:00.000Z'::timestamptz)
on conflict (id) do nothing;


insert into public.announcements (id, title, body, published_at, author_id, tag, pinned)
values
  ('711a61cd-c8c8-5d5b-a049-c4ca186cc997'::uuid, 'Welcome to the Winter 2026 cohort', 'Four interns, three projects, one portal. Your first week is about context, not output: finish the onboarding checklist, meet your mentor, and ship one small task. The AI assistant is live and can answer “where do I find X?” with source links — try it, then tell us what it got wrong.', '2026-11-09T09:00:00.000Z'::timestamptz, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Onboarding', true),
  ('430c13a2-7ae4-5fe9-a728-9195d5e241a6'::uuid, 'Demo day moves to Dec 10', 'The Atlas milestone demo is now Thursday, Dec 10 at 14:00. Bring a working build, a three-minute script, and one honest known limitation. Backup screenshots are encouraged. Calendar invites have been updated.', '2026-11-26T10:30:00.000Z'::timestamptz, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Schedule', false),
  ('7b1fdbbe-9fb4-5fd9-ac98-6036655596e6'::uuid, 'AI assistant is live — with guardrails', 'The assistant answers only from data your role can already access and includes source links. Outputs are advisory and labelled “AI-generated — review needed”. Never paste secrets or private feedback into a prompt. Report wrong answers from the AI page.', '2026-11-24T08:45:00.000Z'::timestamptz, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, 'AI', false),
  ('e078c50d-b3f3-57af-a652-437e0b363900'::uuid, 'Midpoint review: Dec 18', 'Midpoint reviews run all morning on Dec 18. You will get structured feedback, agree one goal for the second half, and close any support gaps. Add your questions to the 1:1 notes beforehand so the time is yours.', '2026-11-28T09:15:00.000Z'::timestamptz, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'Review', true),
  ('c1ccba78-e3eb-5ed8-a93f-2b88521fd050'::uuid, 'New accessibility toolkit in Resources', 'The a11y checklist is now approved and linked from Resources. Use it before requesting review on any UI task. Lumen tokens v0.9 will include focus-ring fixes.', '2026-11-29T11:00:00.000Z'::timestamptz, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'Resources', false)
on conflict (id) do update set title = excluded.title, pinned = excluded.pinned;


-- 10. AI, audit and sync ------------------------------------------------------
insert into public.ai_prompts (id, feature, prompt_template, created_by)
values
  ('9b360e12-3b88-5f1d-aded-e3a3a30d18c4'::uuid, 'knowledge-search', 'Answer using only approved resources and include a source link for each claim. If the answer is not in the sources, say so.', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid),
  ('2dc38a93-636b-540e-ae84-0efa54242f60'::uuid, 'weekly-report', 'Draft a weekly status report from the notes below. Keep blockers as questions. Do not invent hours or outcomes.', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid),
  ('68e2f80d-e90b-5117-abbe-eb1df9ab0741'::uuid, 'deadline-risk', 'List at-risk tasks with ID, owner, due date, and reason, using only portal data. Mark severity and a suggested next action.', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid),
  ('4993a2a3-7614-50e0-a5fd-307fc6c637b6'::uuid, 'task-breakdown', 'Turn this project goal into 5 task cards with acceptance criteria. Do not assign owners or invent deadlines.', '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid)
on conflict (id) do update set prompt_template = excluded.prompt_template;


insert into public.ai_outputs (id, prompt_id, feature, user_id, output, sources, reviewed_by, decision, created_at)
values
  ('c89b7efd-f536-5abe-a985-d2ff6d375a95'::uuid, '2dc38a93-636b-540e-ae84-0efa54242f60'::uuid, 'weekly-report', '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, '**Week of Nov 23**

**Done**
- Shipped empty, loading and error states for People.
- Added checklist progress tests.

**In progress**
- Onboarding checklist component; keyboard fix waiting on Lumen tokens.

**Next week**
- Finish checklist and demo at the Atlas milestone; start magic-link sign in.

**Blockers**
- Can Leah confirm the focus-ring token date?

**Hours** 38', '[{"type":"task","id":"INT-101","title":"Build onboarding checklist component"}]'::jsonb, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'accepted', '2026-11-27T16:30:00.000Z'::timestamptz),
  ('f4e10b09-a6ef-5e72-a59b-fd3f9b64c0e4'::uuid, '68e2f80d-e90b-5117-abbe-eb1df9ab0741'::uuid, 'deadline-risk', 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, '4 tasks are at risk this week. INT-112 is blocked on Lumen tokens (owner Leah), INT-116 is blocked on key rotation (owner Karthik), INT-104 is in review with a warehouse dependency, and INT-105 is due tomorrow with review still open. Suggested action: resolve the two blockers at Friday’s board review and re-date INT-105 if review slips.', '[{"type":"task","id":"INT-112","title":"Fix keyboard navigation on task board"},{"type":"task","id":"INT-116","title":"Validate RLS on metrics tables"},{"type":"task","id":"INT-104","title":"Map metrics source schema"},{"type":"task","id":"INT-105","title":"Audit dashboard color contrast"}]'::jsonb, null, 'pending', '2026-11-30T08:00:00.000Z'::timestamptz),
  ('83936ac0-7288-5655-ac35-83ce925b7b3d'::uuid, '9b360e12-3b88-5f1d-aded-e3a3a30d18c4'::uuid, 'knowledge-search', '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'Start with the local development guide: install Node 20+, copy `.env.example` to `.env`, add your Supabase URL and anon key, then run `npm run dev`. If auth fails, confirm your email exists in profiles and that you have a row in user_roles. Run `npm run typecheck` before opening a PR.', '[{"type":"resource","id":"r-2","title":"Local development setup"},{"type":"resource","id":"r-1","title":"Engineering style guide"}]'::jsonb, null, 'accepted', '2026-11-26T14:20:00.000Z'::timestamptz),
  ('48ca4868-a9b6-5364-a11c-50d4b4b41bce'::uuid, null, 'meeting-summary', '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, '**Decisions**
- Realtime cleanup is Emma’s only priority this week.
- Relay stays in planning until ADR-004 is reviewed.

**Action items**
- Emma: reproduce reconnect issue by Nov 30.
- Daniel: review ADR-004 by Dec 4.
- Leah: confirm token date.

Needs confirmation: the reconnect issue severity.', '[]'::jsonb, null, 'pending', '2026-11-27T10:00:00.000Z'::timestamptz)
on conflict (id) do update set decision = excluded.decision, reviewed_by = excluded.reviewed_by;


insert into public.audit_log (id, actor_id, action, table_name, record_id, at)
values
  ('3f4e0794-d4cb-5e6d-afa4-f236485d7e41'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'UPDATE', 'tasks', 'INT-112', '2026-11-29T09:30:00.000Z'::timestamptz),
  ('fd343579-08a9-5787-abd5-03f88641c029'::uuid, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, 'INSERT', 'task_comments', 'f372630f-b718-5c97-aef9-bcd5dc3e3620', '2026-11-29T09:42:00.000Z'::timestamptz),
  ('dfc2fef6-50ba-59c3-a5b8-d98e54364a63'::uuid, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'INSERT', 'announcements', 'c1ccba78-e3eb-5ed8-a93f-2b88521fd050', '2026-11-29T11:00:00.000Z'::timestamptz),
  ('27ce3867-7029-5ed6-a682-33b81d9ea433'::uuid, '91499980-7348-5e15-a635-f7c889c74888'::uuid, 'UPDATE', 'sync_status', '79527071-2cc0-5d1d-afe0-03f55adf116e', '2026-11-30T06:05:00.000Z'::timestamptz),
  ('080d4f20-4210-5545-a5da-739dd3989b10'::uuid, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, 'UPDATE', 'ai_outputs', '83936ac0-7288-5655-ac35-83ce925b7b3d', '2026-11-29T16:10:00.000Z'::timestamptz),
  ('9806a2a0-151c-5ebc-a14c-66485fc477cc'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'UPDATE', 'tasks', 'INT-101', '2026-11-28T08:20:00.000Z'::timestamptz),
  ('9fef6b3f-51d7-514b-a1a6-cf3a6e73b306'::uuid, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'UPDATE', 'onboarding_checklists', 'c01862ec-3e86-57f9-ac4c-c6edaf9a4b75', '2026-11-14T15:00:00.000Z'::timestamptz),
  ('1a99dcc0-69c4-5022-a6a3-b4ae1dc0ca9b'::uuid, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'UPDATE', 'notification_preferences', '49bd2bcb-5a7d-59eb-ad13-01c133c20941', '2026-11-28T17:30:00.000Z'::timestamptz),
  ('cd0dffef-ad5b-5e34-a8c4-b65a9b7c484e'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'UPDATE', 'reports', '8d5847ef-7284-5e18-af8d-da6874af8918', '2026-11-27T17:10:00.000Z'::timestamptz),
  ('57ab56b2-dea9-5539-a5fe-5ca1be27b011'::uuid, '91499980-7348-5e15-a635-f7c889c74888'::uuid, 'UPDATE', 'notifications', 'c3535dad-0c6e-53b5-abae-264a8136d613', '2026-11-30T06:12:00.000Z'::timestamptz)
on conflict (id) do nothing;


insert into public.sync_status (id, table_name, last_synced_at, status, error, row_count)
values
  ('e1e2863f-e641-567e-ac25-adadefdf9a91'::uuid, 'tasks', '2026-11-30T06:00:00.000Z'::timestamptz, 'synced', null, 18),
  ('aa619603-9e4d-5cd0-a6d9-7a9cfd4cf9ee'::uuid, 'events', '2026-11-30T06:00:00.000Z'::timestamptz, 'synced', null, 16),
  ('24aa5895-5e87-5c07-a551-57c0556795b9'::uuid, 'announcements', '2026-11-30T06:00:00.000Z'::timestamptz, 'synced', null, 5),
  ('79527071-2cc0-5d1d-afe0-03f55adf116e'::uuid, 'resources', '2026-11-30T06:02:00.000Z'::timestamptz, 'warning', '2 pending approvals are not embedded for AI search.', 10),
  ('5be9d8a4-dd4b-5ce7-a8c5-d89f0fe986e5'::uuid, 'resource_embeddings', '2026-11-29T06:00:00.000Z'::timestamptz, 'failed', 'Embedding provider timeout after 30s. Retry scheduled.', 8),
  ('590c713c-a4c0-5e4c-ab80-41ffa37081d4'::uuid, 'notifications', '2026-11-30T06:05:00.000Z'::timestamptz, 'synced', null, 14),
  ('42026f6f-30ed-5563-a680-c8faa0cd4743'::uuid, 'reports', '2026-11-30T06:00:00.000Z'::timestamptz, 'synced', null, 5),
  ('29d37f96-0f3a-5676-a38d-ce96055f9810'::uuid, 'profiles', '2026-11-30T06:00:00.000Z'::timestamptz, 'synced', null, 14)
on conflict (table_name) do update set status = excluded.status, row_count = excluded.row_count, last_synced_at = excluded.last_synced_at;


-- 11. Notifications -----------------------------------------------------------
insert into public.notifications (id, user_id, type, subject, body_html, payload, status, scheduled_at, sent_at, attempts, error, created_at)
values
  ('3384013b-7d17-5604-ae9c-06a2e4eae805'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'task_due_soon', 'Task due soon: Fix keyboard navigation on task board', '<p><strong>INT-112</strong> is due Dec 2 and is currently Blocked.</p><p>Owner who can unblock: Leah Park.</p>', '{"task_id":"INT-112","href":"/tasks?task=INT-112"}'::jsonb, 'sent', '2026-11-30T08:00:00.000Z'::timestamptz, '2026-11-30T08:01:00.000Z'::timestamptz, 1, null, '2026-11-30T08:00:00.000Z'::timestamptz),
  ('3c714461-05a7-57ff-a213-d003719a51aa'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'review_feedback', 'Sara reviewed your People empty states', '<p>Sara approved <strong>INT-106</strong> and left one note about the error state copy.</p>', '{"task_id":"INT-106","href":"/tasks?task=INT-106"}'::jsonb, 'sent', '2026-11-27T17:30:00.000Z'::timestamptz, '2026-11-27T17:31:00.000Z'::timestamptz, 1, null, '2026-11-27T17:30:00.000Z'::timestamptz),
  ('7c0133fe-a802-5e88-ab8f-bdd5e728792b'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'meeting_reminder', '1:1 with Sara tomorrow at 3:00 PM', '<p>Your weekly 1:1 starts tomorrow at 15:00.</p><p>Bring one blocker and one thing you want to learn.</p>', '{"event_id":"ev-2","href":"/calendar"}'::jsonb, 'queued', '2026-12-01T07:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:00:00.000Z'::timestamptz),
  ('7ca10dd2-24fd-5a81-a276-9b1fed0c740c'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'announcement_published', 'New announcement: Midpoint review: Dec 18', '<p>Priya published a new announcement about midpoint reviews.</p>', '{"announcement_id":"an-4","href":"/"}'::jsonb, 'read', '2026-11-28T09:20:00.000Z'::timestamptz, '2026-11-28T09:21:00.000Z'::timestamptz, 1, null, '2026-11-28T09:20:00.000Z'::timestamptz),
  ('759fdb89-6b1f-5b6d-ad70-4dfaccd0b110'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, 'weekly_digest', 'Your week ahead: 2 tasks due, 1 blocked', '<p>INT-101 is due Dec 4. INT-112 is blocked on Lumen tokens. Board review is Friday at 16:00.</p>', '{"href":"/tasks"}'::jsonb, 'read', '2026-11-30T07:30:00.000Z'::timestamptz, '2026-11-30T07:31:00.000Z'::timestamptz, 1, null, '2026-11-30T07:30:00.000Z'::timestamptz),
  ('a5f41a10-b15b-5c65-a10e-8ce437091c50'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'review_requested', 'Review requested: Write onboarding copy review checklist', '<p>Arjun moved <strong>INT-117</strong> to In Review.</p><p>Target response: one business day.</p>', '{"task_id":"INT-117","href":"/tasks?task=INT-117"}'::jsonb, 'sent', '2026-11-28T17:05:00.000Z'::timestamptz, '2026-11-28T17:06:00.000Z'::timestamptz, 1, null, '2026-11-28T17:05:00.000Z'::timestamptz),
  ('6286f791-89db-5f3c-a565-ec22e9834d78'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'review_requested', 'Review requested: Map metrics source schema', '<p>Ravi moved <strong>INT-104</strong> to In Review.</p>', '{"task_id":"INT-104","href":"/tasks?task=INT-104"}'::jsonb, 'read', '2026-11-29T15:12:00.000Z'::timestamptz, '2026-11-29T15:13:00.000Z'::timestamptz, 1, null, '2026-11-29T15:12:00.000Z'::timestamptz),
  ('1be80c59-1dcb-5f08-ae37-eee5f600c69d'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, 'weekly_digest', 'Mentor digest: 2 reviews waiting, 1 blocker escalated', '<p>You have two reviews waiting. INT-112 is blocked on Lumen tokens.</p>', '{"href":"/reports"}'::jsonb, 'queued', '2026-12-04T08:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:31:00.000Z'::timestamptz),
  ('8f5d7739-c972-528b-a47a-d3bb69bfa521'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'task_assigned', 'New task assigned: Build notification preferences UI', '<p><strong>INT-107</strong> was assigned to you by Sara. Due Dec 11.</p>', '{"task_id":"INT-107","href":"/tasks?task=INT-107"}'::jsonb, 'sent', '2026-11-25T14:12:00.000Z'::timestamptz, '2026-11-25T14:13:00.000Z'::timestamptz, 1, null, '2026-11-25T14:12:00.000Z'::timestamptz),
  ('8f2974b3-9756-586a-a49c-9f802c588524'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, 'task_due_soon', 'Task due soon: Subscribe task board to Realtime updates', '<p><strong>INT-103</strong> is due Dec 5.</p>', '{"task_id":"INT-103","href":"/tasks?task=INT-103"}'::jsonb, 'queued', '2026-12-03T08:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:32:00.000Z'::timestamptz),
  ('cbaa3a7d-44d9-5299-ad2c-d0ae2e5640c0'::uuid, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'milestone_demo', 'Atlas milestone demo in 3 days', '<p>The Atlas milestone demo is scheduled for Dec 10 at 14:00. Daniel owns the demo.</p>', '{"milestone_id":"ms-atl-1","href":"/projects"}'::jsonb, 'queued', '2026-12-07T08:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:33:00.000Z'::timestamptz),
  ('d442fb2d-ea35-5729-ad39-b633c2cdfaf4'::uuid, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, 'blocker_escalated', 'Blocker escalated: Validate RLS on metrics tables', '<p><strong>INT-116</strong> is blocked on the production key rotation (owner Karthik Rao).</p>', '{"task_id":"INT-116","href":"/tasks?task=INT-116"}'::jsonb, 'sent', '2026-11-29T10:20:00.000Z'::timestamptz, '2026-11-29T10:21:00.000Z'::timestamptz, 1, null, '2026-11-29T10:20:00.000Z'::timestamptz),
  ('12ef2fb1-2c81-55af-a026-14fbdfbd7d78'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, 'task_assigned', 'New task assigned: Publish Lumen tokens v0.9', '<p><strong>INT-118</strong> was assigned to you by Leah. Due Dec 8.</p>', '{"task_id":"INT-118","href":"/tasks?task=INT-118"}'::jsonb, 'read', '2026-11-25T10:05:00.000Z'::timestamptz, '2026-11-25T10:06:00.000Z'::timestamptz, 1, null, '2026-11-25T10:05:00.000Z'::timestamptz),
  ('c3535dad-0c6e-53b5-abae-264a8136d613'::uuid, '91499980-7348-5e15-a635-f7c889c74888'::uuid, 'system_alert', 'Email delivery failed — 1 notification needs retry', '<p>A weekly digest for Sara failed after 3 attempts. Review the notification log and retry.</p>', '{"notification_id":"n-sara-3","href":"/admin"}'::jsonb, 'failed', '2026-11-29T08:10:00.000Z'::timestamptz, null, 3, 'Provider returned 429: rate limit exceeded.', '2026-11-29T08:10:00.000Z'::timestamptz),
  ('4d2be879-c7e1-57b5-a43d-d0b8ecb214ab'::uuid, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, 'onboarding_step', 'Onboarding step due: first weekly report', '<p>The first weekly report step is due Dec 4. Arjun has not submitted yet.</p>', '{"checklist_id":"oc-10","href":"/onboarding"}'::jsonb, 'queued', '2026-12-03T09:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:34:00.000Z'::timestamptz),
  ('0fa28da6-a0a7-5276-ade8-388067726ed2'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, 'review_requested', 'Review requested: Design email queue retry policy', '<p>Emma moved <strong>INT-108</strong> into planning. ADR review requested before kickoff.</p>', '{"task_id":"INT-108","href":"/tasks?task=INT-108"}'::jsonb, 'queued', '2026-12-02T09:00:00.000Z'::timestamptz, null, 0, null, '2026-11-30T07:35:00.000Z'::timestamptz)
on conflict (id) do nothing;


insert into public.notification_preferences (id, user_id, email_enabled, digest_frequency, types, quiet_hours)
values
  ('6d1d127b-b190-5582-a94a-1952f12236fe'::uuid, 'a651f8bf-0ed0-58eb-a903-e19997f6f54d'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('1814e965-6305-5527-a5e3-4d6f73d01f55'::uuid, 'ea672ef6-00d4-5ede-a7e3-9b013c390eec'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('b8a27956-affd-572b-ab68-b419d5d9f2b7'::uuid, '3437da46-78c7-5ad3-acf0-390ae52963a5'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('2e4f776a-b645-5971-a553-8479becd5539'::uuid, '830764ec-47f4-5787-a26c-df08cfd5e51a'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('a78d4578-113f-5da2-a6c8-5413d4f97448'::uuid, '46b426f1-05ac-562b-a349-d56d81a290da'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('92ecc8d7-12c5-506d-a081-272534b752ea'::uuid, '6b1c27de-b447-5899-af13-b2230d2117a9'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('bb759c8e-1be8-5846-aa8e-da928a7ea8c3'::uuid, '73b7ec5a-b844-5c9e-aaeb-9a799d880497'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('9316ff35-6cff-556a-adf6-f1cca5ef916c'::uuid, '280d8661-6071-5668-ae94-9d9d42abc806'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('7a8b199a-7096-5d60-a7c2-b8089ac7a1d1'::uuid, '91499980-7348-5e15-a635-f7c889c74888'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('413f8db8-d17c-5c0d-a4eb-14676c7b060a'::uuid, '88a5de5f-3b9c-549e-ad44-b992ce3b2acb'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('49bd2bcb-5a7d-59eb-ad13-01c133c20941'::uuid, '22859bfc-7d31-51bb-ab4d-664329137f8c'::uuid, true, 'daily', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '19:00–08:00'),
  ('b9d7ed9b-cefc-5208-a54a-78473b842be4'::uuid, '091b2a85-2170-59fc-a746-d22d9507920d'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('f32288ab-83c8-5994-ab8a-82fa021d1da5'::uuid, 'df961f14-2943-572f-aec8-3ca1c9e6e9fa'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '20:00–07:00'),
  ('911c3a65-a4b6-5494-aef0-d94d81de12d8'::uuid, '53a71416-9a97-54e5-a799-2b2d3ff83eb9'::uuid, true, 'weekly', '{"onboarding_step":true,"weekly_digest":true,"meeting_reminder":true,"milestone_demo":true,"announcement_published":true,"ai_report_ready":true,"task_due_soon":true}'::jsonb, '19:00–08:00')
on conflict (user_id) do update set
  email_enabled = excluded.email_enabled,
  digest_frequency = excluded.digest_frequency,
  types = excluded.types,
  quiet_hours = excluded.quiet_hours;


insert into public.notification_log (id, notification_id, provider_message_id, status, error, at)
values
  ('89f36652-3f3f-5598-a89f-d3a2d42ab603'::uuid, '3384013b-7d17-5604-ae9c-06a2e4eae805'::uuid, 're_9f2a1c', 'sent', null, '2026-11-30T08:01:00.000Z'::timestamptz),
  ('4a4ea232-b3da-5df1-a522-367081a10fa1'::uuid, '3c714461-05a7-57ff-a213-d003719a51aa'::uuid, 're_9f19de', 'sent', null, '2026-11-27T17:31:00.000Z'::timestamptz),
  ('708afe39-3f30-5a4f-aa98-1bc7f9c1daed'::uuid, 'a5f41a10-b15b-5c65-a10e-8ce437091c50'::uuid, 're_9f5c02', 'sent', null, '2026-11-28T17:06:00.000Z'::timestamptz),
  ('338a0a9f-0112-52a2-a8b0-0c20c1d4073d'::uuid, '1be80c59-1dcb-5f08-ae37-eee5f600c69d'::uuid, null, 'failed', 'Provider returned 429: rate limit exceeded.', '2026-11-29T08:10:00.000Z'::timestamptz),
  ('d6ef301c-7b0f-501c-ae5d-d5b340b13d34'::uuid, '8f5d7739-c972-528b-a47a-d3bb69bfa521'::uuid, 're_9f2f77', 'sent', null, '2026-11-25T14:13:00.000Z'::timestamptz),
  ('b77de170-a622-54fe-acaa-62ef0d8603d9'::uuid, 'd442fb2d-ea35-5729-ad39-b633c2cdfaf4'::uuid, 're_9f3a41', 'sent', null, '2026-11-29T10:21:00.000Z'::timestamptz)
on conflict (id) do nothing;


commit;
