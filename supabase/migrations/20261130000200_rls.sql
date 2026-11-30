-- 20261130000200_rls.sql
-- Role-aware Row Level Security. The browser only ever holds the anon key.

-- ---------------------------------------------------------------------------
-- Role helpers. SECURITY DEFINER avoids recursive RLS lookups on user_roles.
-- ---------------------------------------------------------------------------
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select ur.role
  from public.user_roles ur
  where ur.user_id = auth.uid()
  limit 1;
$$;

create or replace function public.has_any_role(variadic allowed text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = any(allowed), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role('coordinator', 'data_admin', 'ai_owner');
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_any_role('coordinator', 'mentor', 'team_lead', 'hr', 'data_admin', 'ai_owner');
$$;

create or replace function public.is_mentor_of(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.interns i
    where i.user_id = target_user
      and i.mentor_id = auth.uid()
  );
$$;

create or replace function public.can_view_task(target_task text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks t
    where t.id = target_task
      and (public.is_staff() or t.assignee_id = auth.uid() or t.mentor_id = auth.uid())
  );
$$;

create or replace function public.can_view_report(report_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    report_user = auth.uid()
    or public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin')
    or public.is_mentor_of(report_user);
$$;

grant execute on function public.current_role() to authenticated;
grant execute on function public.has_any_role(text[]) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_mentor_of(uuid) to authenticated;
grant execute on function public.can_view_task(text) to authenticated;
grant execute on function public.can_view_report(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.teams enable row level security;

drop policy if exists roles_select on public.roles;
create policy roles_select on public.roles
  for select to authenticated using (true);
drop policy if exists roles_write on public.roles;
create policy roles_write on public.roles
  for all to authenticated
  using (public.has_any_role('coordinator', 'data_admin'))
  with check (public.has_any_role('coordinator', 'data_admin'));

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated using (true);
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.has_any_role('coordinator', 'data_admin'))
  with check (id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));
drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles
  for delete to authenticated
  using (public.has_any_role('coordinator', 'data_admin'));

-- Roles are not secret: the People and Admin pages need to show role labels.
drop policy if exists user_roles_select on public.user_roles;
create policy user_roles_select on public.user_roles
  for select to authenticated using (true);
drop policy if exists user_roles_write on public.user_roles;
create policy user_roles_write on public.user_roles
  for all to authenticated
  using (public.has_any_role('coordinator', 'data_admin'))
  with check (public.has_any_role('coordinator', 'data_admin'));

drop policy if exists teams_select on public.teams;
create policy teams_select on public.teams
  for select to authenticated using (true);
drop policy if exists teams_write on public.teams;
create policy teams_write on public.teams
  for all to authenticated
  using (public.has_any_role('coordinator', 'data_admin'))
  with check (public.has_any_role('coordinator', 'data_admin'));

-- ---------------------------------------------------------------------------
-- People and projects
-- ---------------------------------------------------------------------------
alter table public.interns enable row level security;
alter table public.intern_skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.milestones enable row level security;

drop policy if exists interns_select on public.interns;
create policy interns_select on public.interns
  for select to authenticated using (true);
drop policy if exists interns_write on public.interns;
create policy interns_write on public.interns
  for all to authenticated
  using (
    public.has_any_role('coordinator', 'data_admin')
    or mentor_id = auth.uid()
  )
  with check (
    public.has_any_role('coordinator', 'data_admin')
    or mentor_id = auth.uid()
  );

drop policy if exists intern_skills_select on public.intern_skills;
create policy intern_skills_select on public.intern_skills
  for select to authenticated using (true);
drop policy if exists intern_skills_write on public.intern_skills;
create policy intern_skills_write on public.intern_skills
  for all to authenticated
  using (
    user_id = auth.uid()
    or public.has_any_role('mentor', 'coordinator', 'data_admin')
  )
  with check (
    user_id = auth.uid()
    or public.has_any_role('mentor', 'coordinator', 'data_admin')
  );

drop policy if exists projects_select on public.projects;
create policy projects_select on public.projects
  for select to authenticated using (true);
drop policy if exists projects_write on public.projects;
create policy projects_write on public.projects
  for all to authenticated
  using (public.has_any_role('team_lead', 'coordinator', 'data_admin'))
  with check (public.has_any_role('team_lead', 'coordinator', 'data_admin'));

drop policy if exists project_members_select on public.project_members;
create policy project_members_select on public.project_members
  for select to authenticated using (true);
drop policy if exists project_members_write on public.project_members;
create policy project_members_write on public.project_members
  for all to authenticated
  using (public.has_any_role('team_lead', 'coordinator', 'data_admin'))
  with check (public.has_any_role('team_lead', 'coordinator', 'data_admin'));

drop policy if exists milestones_select on public.milestones;
create policy milestones_select on public.milestones
  for select to authenticated using (true);
drop policy if exists milestones_write on public.milestones;
create policy milestones_write on public.milestones
  for all to authenticated
  using (public.has_any_role('team_lead', 'coordinator', 'data_admin'))
  with check (public.has_any_role('team_lead', 'coordinator', 'data_admin'));

-- ---------------------------------------------------------------------------
-- Tasks
-- ---------------------------------------------------------------------------
alter table public.tasks enable row level security;
alter table public.task_dependencies enable row level security;
alter table public.task_comments enable row level security;

drop policy if exists tasks_select on public.tasks;
create policy tasks_select on public.tasks
  for select to authenticated
  using (
    public.is_staff()
    or assignee_id = auth.uid()
    or mentor_id = auth.uid()
  );
drop policy if exists tasks_insert on public.tasks;
create policy tasks_insert on public.tasks
  for insert to authenticated
  with check (public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin'));
drop policy if exists tasks_update on public.tasks;
create policy tasks_update on public.tasks
  for update to authenticated
  using (
    public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin')
    or assignee_id = auth.uid()
  )
  with check (
    public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin')
    or assignee_id = auth.uid()
  );
drop policy if exists tasks_delete on public.tasks;
create policy tasks_delete on public.tasks
  for delete to authenticated
  using (public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin'));

drop policy if exists task_dependencies_select on public.task_dependencies;
create policy task_dependencies_select on public.task_dependencies
  for select to authenticated
  using (public.can_view_task(task_id) and public.can_view_task(depends_on_task_id));
drop policy if exists task_dependencies_write on public.task_dependencies;
create policy task_dependencies_write on public.task_dependencies
  for all to authenticated
  using (public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin'))
  with check (public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin'));

drop policy if exists task_comments_select on public.task_comments;
create policy task_comments_select on public.task_comments
  for select to authenticated
  using (public.can_view_task(task_id));
drop policy if exists task_comments_insert on public.task_comments;
create policy task_comments_insert on public.task_comments
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_task(task_id));
drop policy if exists task_comments_update on public.task_comments;
create policy task_comments_update on public.task_comments
  for update to authenticated
  using (user_id = auth.uid() or public.is_staff())
  with check (user_id = auth.uid() or public.is_staff());
drop policy if exists task_comments_delete on public.task_comments;
create policy task_comments_delete on public.task_comments
  for delete to authenticated
  using (user_id = auth.uid() or public.is_staff());

-- ---------------------------------------------------------------------------
-- Calendar, resources and policy
-- ---------------------------------------------------------------------------
alter table public.events enable row level security;
alter table public.resources enable row level security;
alter table public.faqs enable row level security;
alter table public.onboarding_checklists enable row level security;
alter table public.policies enable row level security;

drop policy if exists events_select on public.events;
create policy events_select on public.events
  for select to authenticated using (true);
drop policy if exists events_write on public.events;
create policy events_write on public.events
  for all to authenticated
  using (public.has_any_role('coordinator', 'team_lead', 'data_admin'))
  with check (public.has_any_role('coordinator', 'team_lead', 'data_admin'));

drop policy if exists resources_select on public.resources;
create policy resources_select on public.resources
  for select to authenticated
  using (approved or public.is_staff());
drop policy if exists resources_write on public.resources;
create policy resources_write on public.resources
  for all to authenticated
  using (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner'))
  with check (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner'));

drop policy if exists faqs_select on public.faqs;
create policy faqs_select on public.faqs
  for select to authenticated
  using (approved or public.is_staff());
drop policy if exists faqs_write on public.faqs;
create policy faqs_write on public.faqs
  for all to authenticated
  using (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner'))
  with check (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner'));

drop policy if exists onboarding_select on public.onboarding_checklists;
create policy onboarding_select on public.onboarding_checklists
  for select to authenticated using (true);
drop policy if exists onboarding_write on public.onboarding_checklists;
create policy onboarding_write on public.onboarding_checklists
  for all to authenticated
  using (
    public.has_any_role('coordinator', 'hr', 'data_admin')
    or public.current_role() = 'intern'
  )
  with check (
    public.has_any_role('coordinator', 'hr', 'data_admin')
    or public.current_role() = 'intern'
  );

drop policy if exists policies_select on public.policies;
create policy policies_select on public.policies
  for select to authenticated
  using (approved or public.is_staff());
drop policy if exists policies_write on public.policies;
create policy policies_write on public.policies
  for all to authenticated
  using (public.has_any_role('hr', 'coordinator', 'data_admin', 'ai_owner'))
  with check (public.has_any_role('hr', 'coordinator', 'data_admin', 'ai_owner'));

-- ---------------------------------------------------------------------------
-- Reports, notes and feedback
-- ---------------------------------------------------------------------------
alter table public.reports enable row level security;
alter table public.meeting_notes enable row level security;
alter table public.feedback enable row level security;
alter table public.announcements enable row level security;

drop policy if exists reports_select on public.reports;
create policy reports_select on public.reports
  for select to authenticated
  using (public.can_view_report(user_id));
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports
  for insert to authenticated
  with check (user_id = auth.uid() or public.is_staff());
drop policy if exists reports_update on public.reports;
create policy reports_update on public.reports
  for update to authenticated
  using (user_id = auth.uid() or public.is_staff() or public.is_mentor_of(user_id))
  with check (user_id = auth.uid() or public.is_staff() or public.is_mentor_of(user_id));
drop policy if exists reports_delete on public.reports;
create policy reports_delete on public.reports
  for delete to authenticated
  using (public.has_any_role('coordinator', 'data_admin'));

drop policy if exists meeting_notes_select on public.meeting_notes;
create policy meeting_notes_select on public.meeting_notes
  for select to authenticated using (true);
drop policy if exists meeting_notes_insert on public.meeting_notes;
create policy meeting_notes_insert on public.meeting_notes
  for insert to authenticated
  with check (created_by = auth.uid() and public.is_staff());
drop policy if exists meeting_notes_update on public.meeting_notes;
create policy meeting_notes_update on public.meeting_notes
  for update to authenticated
  using (
    created_by = auth.uid()
    or auth.uid() = any(attendees)
    or public.is_staff()
  )
  with check (
    created_by = auth.uid()
    or auth.uid() = any(attendees)
    or public.is_staff()
  );
drop policy if exists meeting_notes_delete on public.meeting_notes;
create policy meeting_notes_delete on public.meeting_notes
  for delete to authenticated
  using (public.has_any_role('coordinator', 'data_admin'));

drop policy if exists feedback_select on public.feedback;
create policy feedback_select on public.feedback
  for select to authenticated
  using (
    user_id = auth.uid()
    or from_user_id = auth.uid()
    or public.has_any_role('mentor', 'coordinator', 'hr', 'data_admin')
  );
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert to authenticated
  with check (
    from_user_id = auth.uid()
    and public.has_any_role('mentor', 'coordinator', 'hr')
  );
drop policy if exists feedback_update on public.feedback;
create policy feedback_update on public.feedback
  for update to authenticated
  using (
    from_user_id = auth.uid()
    or public.has_any_role('coordinator', 'hr', 'data_admin')
  )
  with check (
    from_user_id = auth.uid()
    or public.has_any_role('coordinator', 'hr', 'data_admin')
  );
drop policy if exists feedback_delete on public.feedback;
create policy feedback_delete on public.feedback
  for delete to authenticated
  using (public.has_any_role('coordinator', 'hr', 'data_admin'));

drop policy if exists announcements_select on public.announcements;
create policy announcements_select on public.announcements
  for select to authenticated using (true);
drop policy if exists announcements_write on public.announcements;
create policy announcements_write on public.announcements
  for all to authenticated
  using (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin'))
  with check (public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin'));

-- ---------------------------------------------------------------------------
-- AI, audit and notifications
-- ---------------------------------------------------------------------------
alter table public.ai_prompts enable row level security;
alter table public.ai_outputs enable row level security;
alter table public.audit_log enable row level security;
alter table public.sync_status enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notification_log enable row level security;

drop policy if exists ai_prompts_select on public.ai_prompts;
create policy ai_prompts_select on public.ai_prompts
  for select to authenticated
  using (public.has_any_role('ai_owner', 'coordinator', 'data_admin'));
drop policy if exists ai_prompts_write on public.ai_prompts;
create policy ai_prompts_write on public.ai_prompts
  for all to authenticated
  using (public.has_any_role('ai_owner', 'coordinator'))
  with check (public.has_any_role('ai_owner', 'coordinator'));

drop policy if exists ai_outputs_select on public.ai_outputs;
create policy ai_outputs_select on public.ai_outputs
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists ai_outputs_insert on public.ai_outputs;
create policy ai_outputs_insert on public.ai_outputs
  for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists ai_outputs_update on public.ai_outputs;
create policy ai_outputs_update on public.ai_outputs
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
drop policy if exists ai_outputs_delete on public.ai_outputs;
create policy ai_outputs_delete on public.ai_outputs
  for delete to authenticated
  using (public.has_any_role('ai_owner', 'data_admin'));

-- audit_log has no insert/update/delete policies: only the SECURITY DEFINER trigger writes it.
drop policy if exists audit_log_select on public.audit_log;
create policy audit_log_select on public.audit_log
  for select to authenticated using (public.is_admin());

drop policy if exists sync_status_select on public.sync_status;
create policy sync_status_select on public.sync_status
  for select to authenticated using (public.is_admin());
drop policy if exists sync_status_write on public.sync_status;
create policy sync_status_write on public.sync_status
  for all to authenticated
  using (public.has_any_role('data_admin', 'coordinator'))
  with check (public.has_any_role('data_admin', 'coordinator'));

drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications
  for select to authenticated
  using (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications
  for insert to authenticated
  with check (auth.uid() is not null);
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications
  for update to authenticated
  using (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'))
  with check (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications
  for delete to authenticated
  using (public.has_any_role('coordinator', 'data_admin'));

drop policy if exists notification_preferences_select on public.notification_preferences;
create policy notification_preferences_select on public.notification_preferences
  for select to authenticated
  using (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));
drop policy if exists notification_preferences_write on public.notification_preferences;
create policy notification_preferences_write on public.notification_preferences
  for all to authenticated
  using (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'))
  with check (user_id = auth.uid() or public.has_any_role('coordinator', 'data_admin'));

drop policy if exists notification_log_select on public.notification_log;
create policy notification_log_select on public.notification_log
  for select to authenticated
  using (public.has_any_role('coordinator', 'data_admin'));
