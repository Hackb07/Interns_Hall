-- 20261130000100_schema.sql
-- Core schema for the Intern Portal.
-- The browser talks to these tables with the anon key; RLS is applied in the next migration.
-- Task IDs stay human-readable (INT-101) because that is the identifier shown on the board.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared helpers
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
-- Identity: profiles + roles
-- ---------------------------------------------------------------------------
create table if not exists public.roles (
  id text primary key,
  name text not null unique,
  label text not null,
  description text not null default '',
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  team_id uuid,
  title text not null default 'Team member',
  active boolean not null default true,
  avatar_url text,
  bio text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  role text not null references public.roles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_roles_role_idx on public.user_roles (role);

insert into public.roles (id, name, label, description, permissions) values
  ('intern', 'intern', 'Intern', 'Owns assigned tasks, reports and their own profile details.',
    '["read:portal","write:own-tasks","write:own-reports"]'::jsonb),
  ('mentor', 'mentor', 'Mentor', 'Assigns tasks, reviews work and unblocks interns.',
    '["read:portal","manage:tasks","review:reports","write:feedback"]'::jsonb),
  ('team_lead', 'team_lead', 'Team Lead', 'Defines project scope and acceptance criteria.',
    '["read:portal","manage:projects","manage:tasks","review:reports"]'::jsonb),
  ('coordinator', 'coordinator', 'Program Coordinator', 'Owns the portal, access, calendar and announcements.',
    '["read:portal","manage:people","manage:calendar","manage:notifications","view:admin"]'::jsonb),
  ('hr', 'hr', 'People / HR', 'Owns onboarding, policies and compliance.',
    '["read:portal","manage:onboarding","manage:policies","view:reports"]'::jsonb),
  ('ai_owner', 'ai_owner', 'AI Owner', 'Configures AI, reviews outputs and maintains guardrails.',
    '["read:portal","manage:ai","view:admin"]'::jsonb),
  ('data_admin', 'data_admin', 'Data Administrator', 'Maintains tables, schema, sync jobs and backups.',
    '["read:portal","manage:data","view:admin"]'::jsonb)
on conflict (id) do update
set label = excluded.label,
    description = excluded.description,
    permissions = excluded.permissions;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lead_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  drop constraint if exists profiles_team_id_fkey;
alter table public.profiles
  add constraint profiles_team_id_fkey
  foreign key (team_id) references public.teams (id) on delete set null;

-- The app calls this view `users`. It joins profile fields with the single role
-- row from user_roles so the UI never needs to read auth tables directly.
create or replace view public.portal_users
with (security_invoker = true)
as
select
  p.id,
  p.name,
  p.email,
  ur.role as role_id,
  p.team_id,
  p.title,
  p.active,
  p.avatar_url,
  p.bio,
  p.location,
  p.created_at,
  p.updated_at
from public.profiles p
join public.user_roles ur on ur.user_id = p.id;

-- ---------------------------------------------------------------------------
-- People and projects
-- ---------------------------------------------------------------------------
create table if not exists public.interns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete restrict,
  start_date date not null,
  end_date date not null,
  focus_area text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint interns_dates_check check (end_date >= start_date)
);

create table if not exists public.intern_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill text not null,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  evidence_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, skill)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  goal text not null,
  scope_in text not null default '',
  scope_out text not null default '',
  lead_id uuid not null references public.profiles (id) on delete restrict,
  status text not null default 'planning'
    check (status in ('planning', 'active', 'at_risk', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'Member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, user_id)
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  due_date date not null,
  deliverable text not null default '',
  status text not null default 'upcoming'
    check (status in ('upcoming', 'in_progress', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id text primary key,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  description text,
  assignee_id uuid not null references public.profiles (id) on delete restrict,
  mentor_id uuid not null references public.profiles (id) on delete restrict,
  priority text not null default 'P2'
    check (priority in ('P0', 'P1', 'P2', 'P3')),
  status text not null default 'Backlog'
    check (status in ('Backlog', 'To Do', 'In Progress', 'In Review', 'Blocked', 'Done')),
  due_date date not null,
  deliverable text,
  definition_of_done text,
  ai_flags jsonb not null default '[]'::jsonb,
  blocked_reason text,
  blocker_owner_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blocked_tasks_need_a_reason
    check (status <> 'Blocked' or (blocked_reason is not null and length(trim(blocked_reason)) > 0))
);

create index if not exists tasks_assignee_idx on public.tasks (assignee_id);
create index if not exists tasks_status_due_idx on public.tasks (status, due_date);
create index if not exists tasks_project_idx on public.tasks (project_id);

create table if not exists public.task_dependencies (
  id uuid primary key default gen_random_uuid(),
  task_id text not null references public.tasks (id) on delete cascade,
  depends_on_task_id text not null references public.tasks (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (task_id, depends_on_task_id),
  constraint no_self_dependency check (task_id <> depends_on_task_id)
);

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id text not null references public.tasks (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Calendar, resources and policy
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (
    type in ('standup', 'review', 'demo', 'one_on_one', 'onboarding', 'deadline', 'holiday', 'workshop')
  ),
  start_at timestamptz not null,
  end_at timestamptz,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  location text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_start_idx on public.events (start_at);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('doc', 'guide', 'link', 'repo', 'video', 'template')),
  url_or_body text not null,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  approved boolean not null default false,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resources_approved_idx on public.resources (approved);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  approved boolean not null default false,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.onboarding_checklists (
  id uuid primary key default gen_random_uuid(),
  batch_id text not null,
  phase text not null,
  step text not null,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  done boolean not null default false,
  due_date date not null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists onboarding_batch_idx on public.onboarding_checklists (batch_id, position);

create table if not exists public.policies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  version text not null,
  approved boolean not null default false,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reports, notes and feedback
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_of date not null,
  done text not null default '',
  in_progress text not null default '',
  next_week text not null default '',
  blockers text not null default '',
  hours numeric(5, 1) not null default 0 check (hours >= 0 and hours <= 80),
  ai_draft_reviewed_by uuid references public.profiles (id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'reviewed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reports_user_week_idx on public.reports (user_id, week_of desc);

create table if not exists public.meeting_notes (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  title text not null,
  attendees uuid[] not null default '{}',
  discussion text not null default '',
  decisions text not null default '',
  action_items text not null default '',
  ai_summary_confirmed_by uuid references public.profiles (id) on delete set null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  from_user_id uuid not null references public.profiles (id) on delete cascade,
  period text not null,
  strengths text not null default '',
  improvements text not null default '',
  support text not null default '',
  goal text not null default '',
  visibility text not null default 'private' check (visibility in ('private', 'shared')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists feedback_user_idx on public.feedback (user_id);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published_at timestamptz not null default now(),
  author_id uuid not null references public.profiles (id) on delete restrict,
  tag text not null default 'Update',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- AI, audit and notifications
-- ---------------------------------------------------------------------------
create table if not exists public.ai_prompts (
  id uuid primary key default gen_random_uuid(),
  feature text not null,
  prompt_template text not null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_outputs (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid references public.ai_prompts (id) on delete set null,
  feature text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  output text not null,
  sources jsonb not null default '[]'::jsonb,
  reviewed_by uuid references public.profiles (id) on delete set null,
  decision text not null default 'pending'
    check (decision in ('pending', 'accepted', 'edited', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ai_outputs_review_idx on public.ai_outputs (decision, created_at desc);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  table_name text not null,
  record_id text not null,
  at timestamptz not null default now()
);

create index if not exists audit_log_at_idx on public.audit_log (at desc);

create table if not exists public.sync_status (
  id uuid primary key default gen_random_uuid(),
  table_name text not null unique,
  last_synced_at timestamptz not null default now(),
  status text not null default 'synced' check (status in ('synced', 'warning', 'failed')),
  error text,
  row_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  subject text not null,
  body_html text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued'
    check (status in ('queued', 'sent', 'read', 'failed')),
  scheduled_at timestamptz not null default now(),
  sent_at timestamptz,
  attempts integer not null default 0,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notifications_queue_idx
  on public.notifications (status, scheduled_at);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  email_enabled boolean not null default true,
  digest_frequency text not null default 'weekly'
    check (digest_frequency in ('daily', 'weekly', 'off')),
  types jsonb not null default '{}'::jsonb,
  quiet_hours text not null default '20:00–07:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.notifications (id) on delete cascade,
  provider_message_id text,
  status text not null,
  error text,
  at timestamptz not null default now()
);

create index if not exists notification_log_notification_idx
  on public.notification_log (notification_id, at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_roles', 'teams', 'interns', 'intern_skills', 'projects',
    'project_members', 'milestones', 'tasks', 'task_dependencies', 'task_comments',
    'events', 'resources', 'faqs', 'onboarding_checklists', 'policies', 'reports',
    'meeting_notes', 'feedback', 'announcements', 'ai_outputs', 'sync_status',
    'notifications', 'notification_preferences'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants: RLS still decides which rows are visible.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.portal_users to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant execute on functions to authenticated;
