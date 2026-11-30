# Intern Portal — Project & Workflow Blueprint

> Single source of truth for running the intern program. Copy this file to a new
> `intern-portal.md` when starting the next batch, then replace the placeholders.

---

## 1. Purpose

One place where interns find onboarding, their team, assigned tasks, deadlines,
project context, help, and an AI assistant that speeds up routine work. The
backend is **Supabase** (Postgres, Auth, Storage, Realtime, Edge Functions).
This document defines **what the portal contains**, **who owns it**, **how AI is
used safely**, **how data is stored in Supabase**, **how email notifications
work**, **the tech stack**, **the skills needed to build it**, **Claude Code and
OpenCode skills from skills.sh**, and **how to build and recreate it**.

> This file is a build specification, not a running system. Follow §15 to create
> the portal from scratch; it will run the intern program once real data, RLS,
> AI functions, and email workers are wired in.

---

## 2. Portal Sections

| Section | What it holds | Owner | Update frequency |
|---|---|---|---|
| Home / Dashboard | Welcome note, announcements, "this week", quick links, AI digest, notification center | Program Coordinator | Weekly |
| Onboarding | Pre-day-1 checklist, accounts, policies, first-week agenda, AI guide | HR + Mentor | Per batch |
| People | Intern directory, mentors, team leads, roles, contact info | Program Coordinator | On join/leave |
| Projects | Active projects, goals, scope, milestones, status | Project Lead | Weekly |
| Tasks / Board | Tasks by project, assignee, priority, status, due date, AI flags | Mentor | 2–3x per week |
| Calendar | Deadlines, reviews, standups, demo days | Program Coordinator | Weekly |
| Resources | Docs, style guides, repos, tools, SOPs, FAQs | Team Leads | As needed |
| Reports | Weekly status updates, logs, feedback, final review | Intern + Mentor | Weekly |
| AI Assistant | Chat, knowledge search, summaries, drafts, deadline alerts | Coordinator + Team Leads | Daily / automated |

### Page Count & Routes

**Total pages: 11** (10 in-app pages + 1 sign-in page). Every page is rendered
from database records; labels and templates only are defined here.

| # | Page | Route | Purpose | Primary DB tables |
|---|---|---|---|---|
| 1 | Sign In | `/login` | Authentication and role selection | `users`, `roles` |
| 2 | Dashboard | `/` | Welcome, announcements, "this week", AI digest, important dates | `announcements`, `tasks`, `events`, `milestones` |
| 3 | Onboarding | `/onboarding` | Checklists, accounts, policies, first-week agenda | `onboarding_checklists`, `policies`, `users` |
| 4 | People | `/people` | Directory with roles, skills, and focus areas | `users`, `teams`, `interns`, `intern_skills`, `projects` |
| 5 | Projects | `/projects` | Project briefs, milestones, scope, status | `projects`, `milestones`, `project_members` |
| 6 | Tasks / Board | `/tasks` | Kanban/list of tasks with AI flags | `tasks`, `task_comments`, `dependencies` |
| 7 | Calendar | `/calendar` | Deadlines, standups, reviews, demo days | `events`, `milestones`, `tasks` |
| 8 | Resources | `/resources` | Docs, guides, repos, tools, FAQs | `resources`, `faqs` |
| 9 | Reports | `/reports` | Weekly reports, 1:1 notes, feedback, review | `reports`, `meeting_notes`, `feedback` |
| 10 | AI Assistant | `/ai` | Chat, search, drafts, summaries, alerts | `ai_prompts`, `ai_outputs`, plus permitted tables above |
| 11 | Admin / Data Sync | `/admin` | DB status, field mapping, audit log, access review, notification log | `sync_status`, `audit_log`, `notification_log`, all tables |

### Database Tables (minimum)

| Table | Key fields |
|---|---|
| `users` | `id`, `name`, `email`, `role_id`, `team_id`, `active` |
| `roles` | `id`, `name`, `permissions` |
| `teams` | `id`, `name`, `lead_id` |
| `interns` | `user_id`, `mentor_id`, `start_date`, `end_date`, `focus_area` |
| `intern_skills` | `user_id`, `skill`, `level`, `evidence_url` |
| `projects` | `id`, `name`, `goal`, `scope_in`, `scope_out`, `lead_id`, `status` |
| `project_members` | `project_id`, `user_id`, `role` |
| `milestones` | `id`, `project_id`, `title`, `due_date`, `deliverable` |
| `tasks` | `id`, `project_id`, `title`, `assignee_id`, `mentor_id`, `priority`, `status`, `due_date`, `dependencies`, `deliverable`, `definition_of_done`, `ai_flags` |
| `task_comments` | `id`, `task_id`, `user_id`, `body`, `created_at` |
| `events` | `id`, `title`, `type`, `start_at`, `owner_id` |
| `resources` | `id`, `title`, `type`, `url_or_body`, `owner_id`, `approved` |
| `faqs` | `id`, `question`, `answer`, `approved` |
| `onboarding_checklists` | `id`, `batch_id`, `step`, `owner_id`, `done` |
| `policies` | `id`, `title`, `body`, `version`, `approved` |
| `reports` | `id`, `user_id`, `week_of`, `done`, `in_progress`, `next_week`, `blockers`, `hours`, `ai_draft_reviewed_by` |
| `meeting_notes` | `id`, `date`, `attendees`, `discussion`, `decisions`, `action_items`, `ai_summary_confirmed_by` |
| `feedback` | `id`, `user_id`, `from_user_id`, `period`, `strengths`, `improvements`, `support`, `goal`, `visibility` |
| `announcements` | `id`, `title`, `body`, `published_at`, `author_id` |
| `ai_prompts` | `id`, `feature`, `prompt_template`, `created_by` |
| `ai_outputs` | `id`, `prompt_id`, `user_id`, `output`, `sources`, `reviewed_by`, `decision` |
| `audit_log` | `id`, `actor_id`, `action`, `table_name`, `record_id`, `at` |
| `sync_status` | `table_name`, `last_synced_at`, `status`, `error` |
| `notifications` | `id`, `user_id`, `type`, `subject`, `body_html`, `payload`, `status`, `scheduled_at`, `sent_at`, `attempts`, `error` |
| `notification_preferences` | `user_id`, `email_enabled`, `digest_frequency`, `types`, `quiet_hours` |
| `notification_log` | `id`, `notification_id`, `provider_message_id`, `status`, `error`, `at` |

**Supabase naming:** `users` = `auth.users` + `public.profiles`;
`roles` = `public.user_roles`; `dependencies` = `public.task_dependencies`.
All other tables live in `public`.

### Fetch & Sync Rules

- Every page uses `@supabase/supabase-js` with the anon key; no service role key in the browser.
- Supabase RLS enforces access; interns get read-only queries and writes require Mentor, Coordinator, Team Lead, or Admin roles.
- Subscribe with Supabase Realtime to `tasks`, `events`, and `announcements` for live board/dashboard updates.
- Serve files from Supabase Storage; deliverables use signed URLs, resources must have `approved = true`.
- Cache `resources`, `faqs`, `policies`, and `calendar` for 5–10 minutes; support manual refresh.
- AI runs in Edge Functions, queries only tables allowed by §9, and returns source record IDs with each answer.
- `/admin` reads `sync_status`; failed fetches show a "stale data" banner instead of old silent values.
- Emails are queued in `notifications` and sent only by an Edge Function; the browser never sends email directly.
- Starting a new batch means inserting new rows, not copying hardcoded page content.

---

## 3. Roles & Responsibilities (RACI)

| Role | Responsibility | Accountable for |
|---|---|---|
| Program Coordinator | Owns the portal, access, calendar, announcements | Program delivery |
| Mentor | Assigns tasks, reviews work, unblocks intern | Intern growth & daily guidance |
| Team Lead | Defines project scope and acceptance criteria | Project outcome |
| Intern | Updates task status, logs progress, asks for help early | Assigned deliverables |
| HR | Onboarding, policies, compliance | Paperwork & policies |
| AI Owner | Configures AI, reviews AI outputs, maintains guardrails | Safe and useful AI behavior |
| Data Administrator | Maintains tables, schema, sync jobs, backups | Data integrity & availability |

---

## 4. Task Model

Every task must include these fields:

| Field | Values / notes |
|---|---|
| ID | `INT-101`, `INT-102` … (unique, sortable) |
| Title | Short action phrase, e.g. "Build login form validation" |
| Project | Link to project brief |
| Assignee | One intern only |
| Mentor | Reviewer |
| Priority | `P0 critical`, `P1 high`, `P2 normal`, `P3 nice-to-have` |
| Status | `Backlog → To Do → In Progress → In Review → Done`, plus `Blocked` |
| Due date | `YYYY-MM-DD` |
| Dependencies | Other task IDs or external inputs |
| Deliverable | File, PR, doc, demo, etc. |
| Definition of done | Checkable acceptance criteria |
| AI flags | Advisory only: suggested priority, at-risk date, missing acceptance criteria |

Stored in the `tasks` table. Every value shown on the board is fetched from the
database at page load; templates are the only hardcoded structure.

**Rules**
- `Blocked` must always have a reason and an owner who can unblock.
- No task moves to `Done` without the mentor's review.
- Overdue tasks are escalated in the weekly board review.
- AI suggestions are advisory; a human confirms priority, owner, and dates.

---

## 5. Deadlines & Cadence

| Cadence | When | Output |
|---|---|---|
| Daily standup | 10 min, morning | Blockers noted on task board |
| Weekly 1:1 | Mentor + intern | Weekly status report |
| Weekly board review | Friday | Tasks re-prioritized, dates adjusted |
| Milestone demo | End of each project phase | Demo notes + feedback |
| Mid-point review | Halfway through internship | Feedback form |
| Final review | Last week | Summary + recommendation |
| AI digest | Daily morning, weekly Friday | At-risk tasks, overdue items, upcoming deadlines |
| Automated email | On trigger (see §13) | Notification queue + `notification_log` |

Use `YYYY-MM-DD` for all dates. Keep a single "Important Dates" table at the top
of the portal so nobody has to hunt through projects.

### Important Dates (template)

| Date | Event | Owner |
|---|---|---|
| `YYYY-MM-DD` | Batch start / onboarding day | HR |
| `YYYY-MM-DD` | First task assigned | Mentor |
| `YYYY-MM-DD` | Milestone 1 demo | Team Lead |
| `YYYY-MM-DD` | Mid-point review | Coordinator |
| `YYYY-MM-DD` | Final demo + review | Coordinator |
| `YYYY-MM-DD` | Batch end | HR |

Rows are fetched from `events` and `milestones`; the table above shows the
required shape, not fixed content.

---

## 6. Onboarding Path

| Phase | Actions | Owner |
|---|---|---|
| Before day 1 | Send welcome note, prepare accounts/equipment, preview first task | HR + Coordinator |
| Week 1 | Team intros, read docs, shadowing, one small first task, AI guide tour | Mentor |
| Weeks 2–N | Assigned project tasks, weekly 1:1s, milestone demos, AI-assisted reports | Mentor + Team Lead |
| Final week | Handover docs, feedback, exit checklist | Intern + Coordinator |

---

## 7. Copy/Paste Templates

Each template below maps to a database table (see §2). Filled instances are
fetched from the DB; only these empty shapes are defined in this file.

### Intern Profile

```markdown
**Name:**
**Role / Team:**
**Mentor:**
**Start – End date:**
**Projects:**
**Skills / focus areas:**
**Contact:**
```

### Project Brief

```markdown
**Project:**
**Goal / outcome:**
**Scope (in):**
**Scope (out):**
**Team:** (lead, mentor, interns)
**Milestones:** date — deliverable
**Key deadlines:**
**Risks / blockers:**
**Resources / links:**
```

### Task Card

```markdown
**ID / Title:**
**Project:**
**Assignee:**
**Mentor:**
**Priority:**
**Status:**
**Due:**
**Description:**
**Acceptance criteria:**
**Dependencies:**
**AI flags (advisory):**
**Notes / links:**
```

### Weekly Status Report

```markdown
**Week of:**
**Done:**
**In progress:**
**Planned next week:**
**Blockers / help needed:**
**Hours logged:**
**AI draft reviewed by:**
```

### Meeting / 1:1 Notes

```markdown
**Date / attendees:**
**Discussion:**
**Decisions:**
**Action items:** (owner — due date)
**AI summary confirmed by:**
```

### Feedback Form

```markdown
**What went well:**
**What to improve:**
**Support needed:**
**Goal for next period:**
```

### Exit Checklist

```markdown
**Handover doc link:**
**Code / files handed over:**
**Accounts to revoke:**
**Final feedback submitted:**
**AI access revoked:**
**Access removed by:**
```

---

## 8. AI Features

### Feature catalog

| Feature | What it does | Where it appears | Human approval |
|---|---|---|---|
| Onboarding chatbot | Answers "where do I find X?", walks through day-1 checklist, explains policies | Onboarding / Home | Not needed for info; required for account actions |
| Knowledge search | Searches approved docs and answers with source links | Resources / AI Assistant | Review sources before relying |
| Task breakdown helper | Turns a project goal into task cards with acceptance criteria | Projects / Tasks | Mentor approves before board |
| Deadline risk alerts | Flags tasks likely to miss a date from status, age, blockers, dependencies | Dashboard / Calendar | Coordinator reviews alerts |
| Weekly report drafter | Drafts a status report from task updates and 1:1 notes | Reports | Intern edits and submits |
| Meeting notes summarizer | Converts standup/1:1 notes into decisions and action items | Reports / Calendar | Attendee confirms |
| Mentor copilot | Suggests questions, checks missing context, drafts feedback | 1:1s / Feedback | Mentor approves |
| Deliverable review assistant | Checks work against definition of done, suggests tests/docs | Projects | Mentor final review |
| Feedback theme analysis | Clusters feedback into strengths, blockers, recurring issues | Program review | Coordinator validates |
| Personalized learning path | Recommends docs/tasks based on intern skills and goals | Onboarding / People | Mentor adjusts |
| Announcement composer | Drafts the weekly digest from board changes and calendar | Home | Coordinator publishes |
| Plain-language / translation | Rewrites complex docs simply or into another language | Resources | Human check for accuracy |

### Data the AI may use

- Portal sections in §2, task fields in §4, calendar events in §5.
- Intern profile (limited fields), project briefs, weekly reports, 1:1 notes.
- Only approved resources in the Resources section.
- Never private feedback in answers to other interns.

All of the above come from Supabase tables in §2 through the API; the AI must
not use hardcoded portal content or cached copies of private records. Approved
resources are embedded with `pgvector` for ground-source answers; model calls
and prompts run in Edge Functions with secrets from Supabase Vault.

### Guardrails

- AI output is advisory; a human owns assignment, priority, evaluation, and publication.
- Never paste secrets, credentials, personal data, or confidential client info into prompts.
- Label AI content `AI-generated — review needed` and keep source links.
- Respect permissions from §9; AI must not bypass access control.
- Keep an audit log of prompts and any AI action that changes a record.
- Provide a "report wrong answer" path to the AI Owner.

### Rollout plan

| Phase | Scope | Success check |
|---|---|---|
| Phase 1 | Chatbot + knowledge search on approved docs | Answers include source links; few wrong-answer reports |
| Phase 2 | Report drafter + meeting summarizer | Interns edit drafts rather than copy blindly; time saved |
| Phase 3 | Task breakdown + deadline risk alerts | Mentor approves all suggestions; fewer deadline surprises |
| Phase 4 | Feedback analysis + learning paths | Coordinator validates themes before acting |

### Example prompts

```markdown
Summarize this week's task changes into a 5-line digest for the intern dashboard.
List at-risk tasks with ID, owner, due date, and reason, using only portal data.
Turn this project goal into 5 task cards with acceptance criteria; do not assign owners.
Draft a weekly status report from the notes below; leave blockers as questions.
Answer using only approved resources and include a source link for each claim.
```

### AI Review Checklist

```markdown
**Feature used:**
**Data sources checked:**
**Source links present:** yes / no
**Permissions respected:** yes / no
**Human reviewer:**
**Decision:** accept / edit / reject
**Notes:**
```

---

## 9. Access & Permissions

| Area | Who can view | Who can edit |
|---|---|---|
| Home, Resources, Calendar | All interns | Coordinator, Team Leads |
| People | All interns (limited fields) | Coordinator |
| Projects | Program members | Project Lead, Mentors |
| Own tasks / reports | Assigned intern, Mentor, Coordinator | Assigned intern, Mentor |
| Feedback | Intern, Mentor, Coordinator | Mentor, Coordinator |
| AI Assistant | All interns (permission-aware answers) | AI Owner, Coordinator |
| Admin / Data Sync | Data Administrator, Coordinator | Data Administrator |
| Notification preferences / log | Intern (own), Coordinator, Data Administrator | Intern (own preferences), Coordinator |

Permissions are enforced by Supabase RLS policies and Storage policies, not just
in the page UI. Roles come from `public.user_roles` and are read with
`auth.uid()`. Review this table whenever someone joins or leaves the program.

---

## 10. Maintenance

- Update tasks at least twice a week.
- Archive finished projects at the end of each batch.
- Re-check access list on every join/leave.
- Check `/admin` `sync_status` daily and resolve failed fetches.
- Confirm every `public` table has RLS enabled; never expose the service role key.
- Rotate Supabase API keys and Vault secrets when the AI Owner or Admin changes.
- Review Storage bucket policies and signed URL expiry monthly.
- Back up the Supabase database weekly before each board review and test a restore.
- Validate schema and RLS when a new field is added to any table in §2.
- Review AI wrong-answer reports weekly and re-embed approved docs.
- Re-check AI guardrails and `audit_log` monthly.
- Check `notification_log` daily for failed sends and retry or alert the Coordinator.
- Review notification preferences and unsubscribe requests weekly.
- Keep this blueprint in sync when the workflow changes.

---

## 11. How to Recreate This Later (checklist)

1. Copy this file as `intern-portal.md` in the new program folder, use the stack in §14 and build order in §15, and install the agent skills from §17.
2. Create a Supabase project per environment (dev / staging / prod) and set env vars from §12.
3. Run the schema, RLS policies, and Storage bucket setup from §12.
4. Build the 11 pages and routes from the "Page Count & Routes" table in §2 using `@supabase/supabase-js`.
5. Insert program name, dates, people, projects, and tool links as Supabase rows (not in page code).
6. Duplicate the templates in §7 as DB records for each intern, project, and task.
7. Apply permissions from §9 as Supabase RLS policies and schedule the cadence in §5.
8. Configure the email provider, triggers, preferences, and worker from §13.
9. Set up AI features from §8 in rollout order; configure Edge Functions, Vault, and `pgvector` from §12.
10. Run the onboarding path in §6 for the new batch and teach the AI guide.
11. Verify `/admin` shows green `sync_status` and zero failed emails before go-live.
12. At the end, complete the Exit Checklist, revoke AI/email access and Storage policies, archive rows, and export a backup.

---

## 12. Supabase Implementation

### Project setup

| Item | Choice |
|---|---|
| Database | Supabase Postgres, one project per environment: dev / staging / prod |
| Client | `@supabase/supabase-js` in the portal app |
| Auth | Supabase Auth (magic link or SSO), roles in `public.user_roles` |
| DB access | Browser uses the anon key only; service role key only in Edge Functions |
| Files | Supabase Storage buckets `resources`, `deliverables`, `avatars` |
| Realtime | `tasks`, `events`, `announcements`, `sync_status` |
| AI | Edge Functions + Vault secrets + `pgvector` for approved-resource search |
| Jobs | `pg_cron` + `pg_net` calling Edge Functions |
| Backups | Supabase daily backups + weekly manual export |

### Environment variables

```bash
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=resources
```

Never ship `SUPABASE_SERVICE_ROLE_KEY` to the browser. Store model/provider keys
in Supabase Vault and read them inside Edge Functions only.

### Schema notes

- Use `auth.users` for login; keep portal fields in `public.profiles` linked by `id = auth.uid()`.
- Store roles in `public.user_roles` (`user_id`, `role`) and read them in RLS with `public.current_role()`.
- Put all app tables in `public` and enable RLS on every one of them.
- Use `uuid` primary keys, `timestamptz` for event times, `date` for due dates.
- Add `created_at` and `updated_at` to every mutable table.

### RLS policy examples

```sql
create or replace function public.current_role()
returns text language sql stable as $$
  select role from public.user_roles where user_id = auth.uid() limit 1;
$$;

alter table public.tasks enable row level security;

create policy "task_select"
on public.tasks for select
using (
  public.current_role() in ('coordinator','mentor','team_lead','data_admin')
  or assignee_id = auth.uid()
);

create policy "task_write"
on public.tasks for all
using (
  public.current_role() in ('coordinator','mentor','team_lead','data_admin')
)
with check (
  public.current_role() in ('coordinator','mentor','team_lead','data_admin')
);

create policy "feedback_select"
on public.feedback for select
using (
  user_id = auth.uid()
  or public.current_role() in ('mentor','coordinator')
);
```

Apply the same pattern to every table in §2. Keep `ai_outputs`, `audit_log`, and
`sync_status` readable only by Coordinator, AI Owner, and Data Administrator.

### Storage buckets

```sql
insert into storage.buckets (id, name, public) values
  ('resources','resources',true),
  ('deliverables','deliverables',false),
  ('avatars','avatars',true);
```

Use signed URLs for `deliverables` with short expiry. Serve a resource only when
`public.resources.approved = true`.

### Knowledge search with pgvector

```sql
create extension if not exists vector;

create table public.resource_embeddings (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid references public.resources(id) on delete cascade,
  content text not null,
  embedding vector(1536) not null
);

create or replace function public.match_resources(
  query_embedding vector(1536),
  match_count int default 5
)
returns table (resource_id uuid, content text, similarity float)
language sql stable as $$
  select resource_id, content, 1 - (embedding <=> query_embedding) as similarity
  from public.resource_embeddings
  order by embedding <=> query_embedding
  limit match_count;
$$;
```

Embed only approved resources and re-embed when a doc changes.

### Edge Functions

| Function | Trigger | Job |
|---|---|---|
| `ai-assistant` | `/ai` chat | Answer from permitted tables + embeddings, write `ai_outputs` |
| `deadline-digest` | `pg_cron` daily 08:00 | Write at-risk alerts to `announcements`, update dashboard |
| `weekly-report` | Friday / manual | Draft `reports`, require intern review |
| `ai-review` | Task moves to `In Review` | Check definition of done, write `ai_flags` |
| `sync-check` | `pg_cron` daily | Update `sync_status` for all tables |
| `send-notification` | Queue insert / `pg_cron` every 5 min | Send queued emails via provider, write `notification_log` |

### Scheduled jobs

```sql
select cron.schedule('deadline-digest', '0 8 * * *', $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/deadline-digest',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    )
  );
$$);
```

Read the service key from Vault at runtime; never commit it to this file or repo.

### Realtime example

```js
const channel = supabase
  .channel('board')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, refreshBoard)
  .subscribe();
```

### Audit trigger

```sql
create or replace function public.audit_changes()
returns trigger language plpgsql as $$
begin
  insert into public.audit_log (actor_id, action, table_name, record_id, at)
  values (
    auth.uid(),
    tg_op,
    tg_table_name,
    case when tg_op = 'DELETE' then old.id else new.id end,
    now()
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
```

### Backups & recovery

- Keep Supabase automatic daily backups; enable point-in-time recovery if available.
- Export a weekly `pg_dump` to a private Storage bucket.
- Test one restore per batch before archiving the program.

---

## 13. Email Notifications

### Provider & delivery

- Use a transactional email provider: **Resend** by default; SendGrid or Postmark are alternatives.
- Supabase's built-in email is for auth flows only; product notifications go through the provider.
- Store the provider API key in Supabase Vault or Edge Function env, never in the browser or repo.
- `send-notification` reads `notifications` where `status = 'queued'` and `scheduled_at <= now()`,
  sends via the provider, then writes `notification_log` and updates status.
- Use `notification.id` as the provider reference so a `sent` row is never sent twice.
- Retry failed sends up to 3 attempts with backoff; then set `failed` and alert the Coordinator in `/admin`.

### Notification types

| Type | Trigger | Recipient | Critical |
|---|---|---|---|
| `task_assigned` | Task inserted or assignee changed | Assignee | Yes |
| `task_due_soon` | Cron, due within 2 days | Assignee + Mentor | Yes |
| `task_overdue` | Cron, past due and not `Done` | Assignee + Mentor | Yes |
| `review_requested` | Status changes to `In Review` | Mentor | Yes |
| `review_feedback` | Review completed | Assignee | Yes |
| `blocker_escalated` | Status changes to `Blocked` | Mentor + Team Lead | Yes |
| `onboarding_step` | Checklist step due | Intern + HR | No |
| `weekly_digest` | Friday cron | Intern + Mentor | No |
| `meeting_reminder` | 1:1 starts in 1 hour | Intern + Mentor | No |
| `milestone_demo` | Milestone in 3 days | Project members | No |
| `announcement_published` | Announcement inserted | All interns | No |
| `ai_report_ready` | Report draft generated | Intern | No |

### Preferences

- `notification_preferences.types` is a JSONB map of opt-in flags for non-critical types.
- Critical types cannot be disabled; they respect `quiet_hours` by sending the next morning.
- `digest_frequency` is `daily`, `weekly`, or `off` and applies only to digests.
- Every non-critical email includes a link to update preferences.

### Queue trigger example

```sql
create or replace function public.notify_task_assigned()
returns trigger language plpgsql as $$
begin
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  values (
    new.assignee_id,
    'task_assigned',
    'New task assigned: ' || new.title,
    '<p>You have a new task: <strong>' || new.title || '</strong></p>',
    jsonb_build_object('task_id', new.id),
    'queued',
    now()
  );
  return new;
end;
$$;

create trigger task_assigned_notify_insert
after insert on public.tasks
for each row execute function public.notify_task_assigned();

create trigger task_assigned_notify_update
after update of assignee_id on public.tasks
for each row
when (new.assignee_id is distinct from old.assignee_id)
execute function public.notify_task_assigned();
```

### Deadline reminder job

```sql
create or replace function public.queue_deadline_reminders()
returns void language sql as $$
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  select
    t.assignee_id,
    'deadline_approaching',
    'Task due soon: ' || t.title,
    '<p>Task <strong>' || t.title || '</strong> is due on ' || t.due_date || '</p>',
    jsonb_build_object('task_id', t.id),
    'queued',
    now()
  from public.tasks t
  where t.status not in ('Done', 'Blocked')
    and t.due_date between current_date and current_date + interval '2 days'
    and not exists (
      select 1 from public.notifications n
      where n.type = 'deadline_approaching'
        and n.payload->>'task_id' = t.id::text
        and n.scheduled_at::date = current_date
    );
$$;
```

### Edge Function send example

```ts
const queue = await supabase
  .from('notifications')
  .select('id, user_id, subject, body_html, attempts')
  .eq('status', 'queued')
  .lte('scheduled_at', new Date().toISOString())
  .limit(50);

for (const n of queue.data ?? []) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', n.user_id)
    .single();

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')!}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Intern Portal <portal@yourdomain.com>',
      to: profile?.email,
      subject: n.subject,
      html: n.body_html,
      tags: [{ name: 'notification_id', value: n.id }],
    }),
  });

  const result = res.ok ? await res.json() : { id: null, error: await res.text() };
  const status = res.ok ? 'sent' : n.attempts + 1 >= 3 ? 'failed' : 'queued';

  await supabase
    .from('notifications')
    .update({
      status,
      sent_at: res.ok ? new Date().toISOString() : null,
      attempts: n.attempts + 1,
      error: res.ok ? null : result.error,
    })
    .eq('id', n.id);

  await supabase.from('notification_log').insert({
    notification_id: n.id,
    provider_message_id: result.id ?? null,
    status,
    error: res.ok ? null : result.error,
    at: new Date().toISOString(),
  });
}
```

### Worker schedule

```sql
select cron.schedule('send-notification', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-notification',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
    )
  );
$$);
```

### Email template

```markdown
**Subject:**
**Hi {name},**
**What changed:**
**What you need to do:**
**Due date:**
**Link to portal:**
**Manage preferences:**
```

### Testing checklist

- Send one test email for every type in the table above.
- Confirm an intern cannot read another intern's `notifications` through RLS.
- Fire the same trigger twice and confirm only one email is sent.
- Force a provider failure and confirm retry, `failed` status, and Coordinator alert.
- Verify quiet hours and preference opt-outs before go-live.

---

## 14. Tech Stack

### Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite | Fast SPA, clean Supabase client integration |
| UI | Tailwind CSS + shadcn/ui | Consistent components and quick page building |
| Routing | React Router | Maps to the 11 routes in §2 |
| Server state | TanStack Query | Caching, refetching, optimistic updates |
| Forms / validation | React Hook Form + Zod | Type-safe forms matching DB fields |
| Icons | Lucide React | Lightweight icon set |
| Charts (optional) | Recharts | Dashboard metrics if needed |
| Database | Supabase Postgres | Tables, RLS, SQL triggers, `pg_cron` |
| Auth | Supabase Auth | Magic link or SSO, `auth.uid()` for RLS |
| Storage | Supabase Storage | Resources, deliverables, avatars |
| Realtime | Supabase Realtime | Live task board and dashboard |
| Server logic | Supabase Edge Functions (Deno / TypeScript) | AI, email worker, scheduled jobs |
| AI search | `pgvector` | Grounded answers from approved resources |
| AI model | Model provider called from Edge Functions | Chat, drafts, summaries, alerts |
| Email | Resend, key in Supabase Vault | Transactional notifications |
| Jobs | `pg_cron` + `pg_net` | Digests, reminders, sync checks |
| Hosting | Vercel (or Netlify / Cloudflare Pages) | Frontend deploy with managed env vars |
| CI/CD | GitHub Actions | Lint, typecheck, tests, deploy |
| Testing | Vitest + Playwright | Unit tests and end-to-end flows |
| Code quality | ESLint + Prettier | Consistent formatting |
| Config | `.env.example` locally, host env in production | Keep secrets out of the repo |

Local requirements: Node.js 20+, pnpm or npm, Git, and the Supabase CLI.

### Project structure

```text
intern-portal/
├─ src/
│  ├─ app/
│  ├─ components/
│  ├─ pages/
│  ├─ lib/
│  ├─ hooks/
│  ├─ types/
│  └─ styles/
├─ supabase/
│  ├─ migrations/
│  ├─ functions/
│  └─ seed.sql
├─ tests/
├─ .env.example
└─ package.json
```

### Environment variables

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
AI_PROVIDER_API_KEY=
```

Only `VITE_*` values reach the browser. All other keys belong in Edge Function
env or Supabase Vault and must never be committed.

### Starter commands

```bash
pnpm create vite@latest intern-portal -- --template react-ts
pnpm add @supabase/supabase-js @tanstack/react-query react-router-dom react-hook-form zod @hookform/resolvers tailwindcss lucide-react
pnpm add -D vitest @playwright/test eslint prettier
npx shadcn@latest init
supabase init
```

### Alternatives

| Need | Alternative |
|---|---|
| SSR or SEO | Next.js App Router with Supabase Auth helpers |
| Internal no-code build | Retool or Appsmith connected to Supabase |
| Email provider | SendGrid or Postmark instead of Resend |
| AI provider | Anthropic, Gemini, or a self-hosted model |
| Hosting | Netlify or Cloudflare Pages instead of Vercel |

---

## 15. Build-from-Scratch Roadmap

Use this order so each phase can be tested before the next one depends on it.

| Phase | Build | Uses sections | Done when |
|---|---|---|---|
| 0 | Repo, env vars, hosting, dev/staging/prod Supabase projects | §14 | App runs locally and connects to dev Supabase |
| 1 | Tables, roles, RLS policies, Storage buckets | §2, §9, §12 | RLS blocks cross-intern reads and writes |
| 2 | Supabase Auth, app shell, 11 routes | §2 | Sign-in works and all routes render empty states |
| 3 | CRUD pages: People, Projects, Tasks, Calendar, Resources, Reports | §2, §4, §7 | Mentors can assign tasks; interns can update status |
| 4 | Dashboard, notification center, `/admin`, Realtime | §2, §12 | Board updates live; admin shows sync status |
| 5 | Email provider, triggers, preferences, worker | §13 | Reminder and assignment emails arrive; retries work |
| 6 | AI assistant, drafts, risk alerts, embeddings | §8, §12, §14 | Answers cite sources and require human approval |
| 7 | Lint, typecheck, unit/E2E tests, production deploy | §14 | CI passes and production URL is live |
| 8 | Run a real batch: onboarding, tasks, reviews, demos | §5, §6, §11 | Interns are onboarded and reviews happen on schedule |
| 9 | Recreate for the next batch | §11 | Copy file, add new DB rows, new batch goes live |

### Definition of done for the portal

- An intern can sign in, see only their own private data, and open all 11 pages.
- A mentor can assign a task and is notified when it moves to `In Review`.
- A coordinator can publish announcements and see email/sync failures in `/admin`.
- Deadline reminder emails are sent automatically without manual action.
- AI outputs are labeled, source-linked, and approved by a human before publication.
- A new batch can be started by inserting rows, not by rewriting page code.

### What still has to be written

This file defines the behavior; implementation still requires:

- Frontend pages and components for the 11 routes.
- SQL migrations for the tables, RLS policies, triggers, and buckets in §2 and §12.
- Edge Functions for AI and email from §12 and §13.
- Email templates and notification preference UI from §13.
- Tests and CI configuration from §14.
- Skill assignments and learning order from §16.
- Agent skills installed and reviewed from §17.

---

## 17. AI Agent Skills from skills.sh (Claude Code + OpenCode)

### What they are

`skills.sh` is the agent skills directory. A skill is a reusable `SKILL.md`
instruction file that gives an AI coding agent procedural knowledge for a task.
The same skills work with **Claude Code** and **OpenCode** because the CLI
installs them into your repository.

- Directory and docs: `https://skills.sh`
- Install command: `npx skills add <owner>/<repo>`
- Run the command from the project root, then start a new agent session.
- Review each skill before use; skills are instructions, not guaranteed-safe code.

### Install commands

```bash
npx skills add vercel-labs/skills
npx skills add vercel-labs/agent-skills
npx skills add supabase/agent-skills
npx skills add anthropics/skills
npx skills add mattpocock/skills
npx skills add nextlevelbuilder/ui-ux-pro-max-skill
npx skills add leonxlnx/taste-skill
```

### Recommended skills for this project

| Need | Skill | Source | Where it helps |
|---|---|---|---|
| Discover more skills | `find-skills` | `vercel-labs/skills` | Find a skill for any build phase |
| React quality | `vercel-react-best-practices` | `vercel-labs/agent-skills` | Frontend pages in §15 phase 3 |
| UI consistency | `web-design-guidelines`, `vercel-composition-patterns` | `vercel-labs/agent-skills` | Layout, nav, dashboard |
| Design quality | `ui-ux-pro-max`, `design-taste-frontend`, `minimalist-ui` | `nextlevelbuilder/ui-ux-pro-max-skill`, `leonxlnx/taste-skill` | Intern-facing UI |
| Supabase/Postgres | `supabase-postgres-best-practices` | `supabase/agent-skills` | Schema, RLS, indexes in §12 |
| Frontend design | `frontend-design` | `anthropics/skills` | Page styling and components |
| Custom skills | `skill-creator` | `anthropics/skills` | Write your own portal skills |
| Modeling | `domain-modeling`, `codebase-design` | `mattpocock/skills` | Model interns, tasks, projects before coding |
| Spec to work | `to-spec`, `to-tickets`, `implement`, `implement-spec` | `mattpocock/skills` | Turn this markdown into tickets and code |
| Debugging | `diagnosing-bugs`, `resolving-merge-conflicts` | `mattpocock/skills` | Fix issues during phases 3–7 |
| Review | `code-review`, `git-guardrails-claude-code` | `mattpocock/skills` | Pull request checks |
| AI writing | `writing-for-agents` | `mattpocock/skills` | Better AI prompts in §8 |
| Handoff | `claude-handoff`, `retro` | `mattpocock/skills` | Resume work and review a batch |

### Claude Code setup

- Run `npx skills add <owner>/<repo>` from the project root.
- Claude Code picks up `SKILL.md` files automatically in the next session.
- Keep installed skills in the repo so every collaborator gets the same instructions.
- Ask the agent to follow `intern-portal.md` and name the phase from §15.

### OpenCode setup

- The same CLI installs repo-scoped skills that OpenCode can use.
- OpenCode discovers `.opencode/skills`, `.claude/skills`, and `.agents/skills` in the project,
  plus `~/.config/opencode/skills`, `~/.claude/skills`, and `~/.agents/skills` globally.
- Mention a skill as `@skill-id` in a prompt to load it explicitly.
- Optional extra sources can be added in `opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["./team-skills", "./.claude/skills"]
}
```

### Custom skill for this portal

Create one of these files to give the agent a repeatable build workflow:

```markdown title=".opencode/skills/intern-portal-builder/SKILL.md"
---
name: Intern Portal Builder
description: Build the intern portal from intern-portal.md using React, Supabase, and Vite
---

## Workflow

1. Read `intern-portal.md` sections §2, §9, §12, §14, §15, and §17.
2. Confirm the active build phase from §15 before editing files.
3. Apply RLS rules from §9 and §12 to every new table.
4. Add notifications from §13 when a trigger or deadline task is built.
5. Run lint, typecheck, and tests after each phase.
```

Use the same file under `.claude/skills/intern-portal-builder/SKILL.md` for Claude Code.

### Safety rules

- Read installed `SKILL.md` files before letting an agent follow them.
- Prefer official sources: `supabase`, `anthropics`, `vercel-labs`.
- Re-review skills after updates; pin versions when the CLI supports it.
- Never put API keys, service role keys, or intern personal data in a skill prompt.

---

## 16. Skills for Building This Portal

### Builder skill map

| Skill | Why it is needed | Level | Where used |
|---|---|---|---|
| HTML + CSS fundamentals | Structure and styling of all 11 pages | Must | All pages |
| TypeScript | Type-safe frontend and Edge Functions | Must | §14 |
| React | Component-based UI | Must | Frontend |
| Vite | Local development and production build | Must | §14 |
| Tailwind CSS | Consistent utility-based styling | Should | UI |
| shadcn/ui | Accessible ready-made components | Nice | UI |
| React Router | Maps routes to the 11 pages | Must | §2 |
| TanStack Query | Caching, refetching, optimistic updates | Should | Data fetching |
| React Hook Form + Zod | Validated task/project/report forms | Should | §7 |
| PostgreSQL | Tables, queries, joins, constraints | Must | §2 |
| Supabase Auth | Sign-in and `auth.uid()` identity | Must | §9, §12 |
| Row Level Security | Access control per role and owner | Must | §9, §12 |
| SQL functions + triggers | Notification queue and audit logging | Should | §12, §13 |
| Supabase Storage | Resources, deliverables, signed URLs | Should | §12 |
| Supabase Realtime | Live task board and dashboard | Should | §12 |
| Edge Functions (Deno/TypeScript) | Server-side AI and email workers | Must | §12, §13 |
| REST API integration | Calling the email and AI providers | Should | §13 |
| Transactional email | Automated intern notifications | Must | §13 |
| Prompt design | Safe, source-linked AI drafts and summaries | Should | §8 |
| `pgvector` | Grounded search over approved resources | Nice | §12 |
| Git + GitHub | Version control, branches, pull requests | Must | Repo workflow |
| ESLint + Prettier | Code consistency | Should | §14 |
| Vitest + Playwright | Unit and end-to-end testing | Should | §14 |
| CI/CD with GitHub Actions | Automated checks and deploy | Should | §14 |
| Hosting and env management | Production deploy and secret config | Should | §14 |
| UX and accessibility | Usable portal for every intern | Should | All pages |
| Program coordination | Roles, deadlines, reviews, onboarding | Must | §3, §5, §6 |

### Learning order

1. HTML, CSS, TypeScript, React, Git.
2. PostgreSQL basics and Supabase Auth.
3. RLS policies and role-based access.
4. React Router, TanStack Query, and validated forms.
5. Supabase Storage and Realtime.
6. Edge Functions and transactional email.
7. AI prompts, `pgvector`, and human review flows.
8. Testing, CI/CD, hosting, and monitoring.

### Skills to track for interns

These are portal data, not builder requirements. They feed task assignment and
personalized learning paths in §8.

| Field | Example values | Stored in |
|---|---|---|
| `focus_area` | frontend, backend, design, data, QA, documentation | `interns` |
| `skill` | React, TypeScript, SQL, Git, Figma, Testing | `intern_skills` |
| `level` | beginner, intermediate, advanced | `intern_skills` |
| `evidence_url` | pull request, doc, or demo link | `intern_skills` |
| `goal` | learn a skill by a date | `reports`, `feedback` |

### Minimum skill set to start

If building alone, start with HTML/CSS, TypeScript, React, SQL, Supabase Auth +
RLS, Git, and basic testing. Add Tailwind, Realtime, Edge Functions, email, AI,
and CI/CD after the core CRUD pages work.
