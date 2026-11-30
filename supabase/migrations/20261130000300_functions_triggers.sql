-- 20261130000300_functions_triggers.sql
-- Signup bootstrap, audit trail and the notification queue triggers.

-- ---------------------------------------------------------------------------
-- New auth user -> profile + default intern role
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, title)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'member'), '@', 1)),
    coalesce(new.email, ''),
    'Team member'
  )
  on conflict (id) do update
  set email = excluded.email
  where public.profiles.email is distinct from excluded.email;

  insert into public.user_roles (user_id, role)
  values (new.id, 'intern')
  on conflict (user_id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Audit trail
-- ---------------------------------------------------------------------------
create or replace function public.audit_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid := auth.uid();
  record text;
begin
  record := case when tg_op = 'DELETE' then old.id::text else new.id::text end;
  insert into public.audit_log (actor_id, action, table_name, record_id, at)
  values (actor, tg_op, tg_table_name, record, now());
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_roles', 'interns', 'intern_skills', 'projects', 'milestones',
    'tasks', 'task_dependencies', 'task_comments', 'events', 'resources', 'faqs',
    'onboarding_checklists', 'policies', 'reports', 'meeting_notes', 'feedback',
    'announcements', 'ai_outputs', 'notification_preferences'
  ]
  loop
    execute format('drop trigger if exists audit_changes on public.%I', t);
    execute format(
      'create trigger audit_changes after insert or update or delete on public.%I
       for each row execute function public.audit_changes()',
      t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Notification helpers
-- ---------------------------------------------------------------------------
create or replace function public.queue_notification(
  target_user uuid,
  notification_type text,
  subject text,
  body_html text,
  payload jsonb default '{}'::jsonb,
  scheduled_at timestamptz default now()
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  values (
    target_user, notification_type, subject, body_html, payload, 'queued', scheduled_at
  )
  returning id into new_id;
  return new_id;
end;
$$;

create or replace function public.notify_task_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.queue_notification(
    new.assignee_id,
    'task_assigned',
    'New task assigned: ' || new.title,
    '<p>You have a new task: <strong>' || new.title || '</strong></p>'
      || '<p>Due ' || new.due_date || '. <a href="/tasks?task=' || new.id || '">Open the task</a>.</p>',
    jsonb_build_object('task_id', new.id, 'href', '/tasks?task=' || new.id),
    now()
  );
  return new;
end;
$$;

create or replace function public.notify_task_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  project_lead uuid;
begin
  if new.assignee_id is distinct from old.assignee_id then
    perform public.queue_notification(
      new.assignee_id,
      'task_assigned',
      'Task assigned: ' || new.title,
      '<p><strong>' || new.title || '</strong> is now assigned to you.</p>',
      jsonb_build_object('task_id', new.id, 'href', '/tasks?task=' || new.id),
      now()
    );
  end if;

  if new.status = 'In Review' and old.status is distinct from 'In Review' then
    perform public.queue_notification(
      new.mentor_id,
      'review_requested',
      'Review requested: ' || new.title,
      '<p><strong>' || new.title || '</strong> is ready for review.</p>',
      jsonb_build_object('task_id', new.id, 'href', '/tasks?task=' || new.id),
      now()
    );
  end if;

  if new.status = 'Blocked' and old.status is distinct from 'Blocked' then
    perform public.queue_notification(
      new.mentor_id,
      'blocker_escalated',
      'Blocker: ' || new.title,
      '<p><strong>' || new.title || '</strong> is blocked.</p>'
        || '<p>' || coalesce(new.blocked_reason, 'No reason recorded.') || '</p>',
      jsonb_build_object('task_id', new.id, 'href', '/tasks?task=' || new.id),
      now()
    );
    select lead_id into project_lead from public.projects where id = new.project_id;
    if project_lead is not null and project_lead <> new.mentor_id then
      perform public.queue_notification(
        project_lead,
        'blocker_escalated',
        'Blocker: ' || new.title,
        '<p><strong>' || new.title || '</strong> is blocked and needs a decision.</p>',
        jsonb_build_object('task_id', new.id, 'href', '/tasks?task=' || new.id),
        now()
      );
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.notify_report_submitted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  mentor uuid;
begin
  if tg_op = 'INSERT' then
    if new.status = 'submitted' then
      select mentor_id into mentor from public.interns where user_id = new.user_id;
      if mentor is not null then
        perform public.queue_notification(
          mentor,
          'review_requested',
          'Weekly report submitted',
          '<p>A weekly report is ready for review.</p>',
          jsonb_build_object('report_id', new.id, 'href', '/reports'),
          now()
        );
      end if;
    end if;
  else
    if new.status = 'submitted' and old.status is distinct from 'submitted' then
      select mentor_id into mentor from public.interns where user_id = new.user_id;
      if mentor is not null then
        perform public.queue_notification(
          mentor,
          'review_requested',
          'Weekly report submitted',
          '<p>A weekly report is ready for review.</p>',
          jsonb_build_object('report_id', new.id, 'href', '/reports'),
          now()
        );
      end if;
    elsif new.status = 'reviewed' and old.status is distinct from 'reviewed' then
      perform public.queue_notification(
        new.user_id,
        'review_feedback',
        'Weekly report reviewed',
        '<p>Your weekly report has been reviewed.</p>',
        jsonb_build_object('report_id', new.id, 'href', '/reports'),
        now()
      );
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.notify_announcement_published()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  select
    ur.user_id,
    'announcement_published',
    'Announcement: ' || new.title,
    '<p>' || new.title || '</p><p><a href="/">Open the portal</a></p>',
    jsonb_build_object('announcement_id', new.id, 'href', '/'),
    'queued',
    now()
  from public.user_roles ur
  where ur.role = 'intern';
  return new;
end;
$$;

drop trigger if exists tasks_notify_created on public.tasks;
create trigger tasks_notify_created
  after insert on public.tasks
  for each row execute function public.notify_task_created();

drop trigger if exists tasks_notify_updated on public.tasks;
create trigger tasks_notify_updated
  after update on public.tasks
  for each row execute function public.notify_task_updated();

drop trigger if exists reports_notify on public.reports;
create trigger reports_notify
  after insert or update of status on public.reports
  for each row execute function public.notify_report_submitted();

drop trigger if exists announcements_notify on public.announcements;
create trigger announcements_notify
  after insert on public.announcements
  for each row execute function public.notify_announcement_published();

-- ---------------------------------------------------------------------------
-- Cron-callable enqueue functions (sending happens in send-notification)
-- ---------------------------------------------------------------------------
create or replace function public.queue_deadline_reminders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  inserted integer := 0;
begin
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  select
    t.assignee_id,
    case when t.due_date < current_date then 'task_overdue' else 'task_due_soon' end,
    case
      when t.due_date < current_date then 'Overdue task: ' || t.title
      else 'Task due soon: ' || t.title
    end,
    '<p><strong>' || t.id || '</strong> is due ' || t.due_date || '.</p>'
      || '<p>Status: ' || t.status || '.</p>',
    jsonb_build_object('task_id', t.id, 'href', '/tasks?task=' || t.id),
    'queued',
    now()
  from public.tasks t
  where t.status not in ('Done')
    and t.due_date <= current_date + interval '2 days'
    and not exists (
      select 1
      from public.notifications n
      where n.user_id = t.assignee_id
        and n.type in ('task_due_soon', 'task_overdue')
        and n.payload ->> 'task_id' = t.id
        and n.scheduled_at::date = current_date
    );
  get diagnostics inserted = row_count;
  return inserted;
end;
$$;

create or replace function public.queue_weekly_digests()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  inserted integer := 0;
begin
  insert into public.notifications (
    user_id, type, subject, body_html, payload, status, scheduled_at
  )
  select
    ur.user_id,
    'weekly_digest',
    'Your week ahead in the Intern Portal',
    '<p>Your weekly digest is ready. Review your tasks, deadlines and reports.</p>',
    jsonb_build_object('href', '/'),
    'queued',
    now()
  from public.user_roles ur
  where ur.role = 'intern'
    and not exists (
      select 1
      from public.notifications n
      where n.user_id = ur.user_id
        and n.type = 'weekly_digest'
        and n.scheduled_at > now() - interval '6 days'
    );
  get diagnostics inserted = row_count;
  return inserted;
end;
$$;

grant execute on function public.queue_notification(uuid, text, text, text, jsonb, timestamptz) to authenticated;
grant execute on function public.queue_deadline_reminders() to authenticated;
grant execute on function public.queue_weekly_digests() to authenticated;
