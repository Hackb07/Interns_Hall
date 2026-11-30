import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = process.cwd();
const tempFile = path.join(root, '.tmp', 'seed.cjs');
mkdirSync(path.dirname(tempFile), { recursive: true });

execFileSync(
  process.execPath,
  [
    path.join(root, 'node_modules', 'esbuild', 'bin', 'esbuild'),
    path.join(root, 'src', 'lib', 'seed.ts'),
    '--bundle',
    '--platform=node',
    '--format=cjs',
    `--outfile=${tempFile}`,
  ],
  { stdio: 'inherit' },
);

const require = createRequire(import.meta.url);
const db = require(tempFile).createSeedDatabase();

const uuid = (value) => {
  const hash = createHash('sha1').update(`intern-portal:${value}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
};

const user = (id) => (id ? uuid(id) : null);
const team = (id) => (id ? uuid(id) : null);
const project = (id) => (id ? uuid(id) : null);
const prompt = (id) => (id ? uuid(id) : null);
const note = (id) => (id ? uuid(id) : null);
const notif = (id) => (id ? uuid(id) : null);

const text = (value) => {
  if (value === null || value === undefined) return 'null';
  return `'${String(value).replaceAll("'", "''")}'`;
};
const json = (value) => `${text(JSON.stringify(value ?? null))}::jsonb`;
const bool = (value) => (value ? 'true' : 'false');
const num = (value) => String(value ?? 0);
const textArray = (values = []) =>
  values.length ? `array[${values.map(text).join(', ')}]::text[]` : `'{}'::text[]`;
const uuidArray = (values = []) =>
  values.length ? `array[${values.map((value) => `${text(user(value))}::uuid`).join(', ')}]::uuid[]` : `'{}'::uuid[]`;

function insert(table, rows, columns, conflict = 'do nothing') {
  if (!rows.length) return '';
  const values = rows
    .map((row) => `  (${columns.map((column) => row[column]).join(', ')})`)
    .join(',\n');
  return `insert into public.${table} (${columns.map((column) => column.replace(/^.*: /, '')).join(', ')})\nvalues\n${values}\n${conflict};\n\n`;
}

function insertMapped(table, rows, mapping, conflict = 'do nothing') {
  if (!rows.length) return '';
  const keys = Object.keys(mapping);
  const values = rows
    .map(
      (row) =>
        `  (${keys
          .map((key) => {
            const value = mapping[key];
            return typeof value === 'function' ? value(row[key], row) : value;
          })
          .join(', ')})`,
    )
    .join(',\n');
  return `insert into public.${table} (${keys.join(', ')})\nvalues\n${values}\n${conflict};\n\n`;
}

const roleRows = db.roles.map((role) => ({
  id: text(role.name),
  name: text(role.name),
  label: text(role.label),
  description: text(role.description),
  permissions: json(role.permissions),
}));

const userIds = new Map(db.users.map((row) => [row.id, uuid(row.id)]));
const demoUsers = db.users.map((row) => ({
  id: userIds.get(row.id),
  name: row.name,
  email: row.email,
}));

const authValues = demoUsers
  .map(
    (row) => `  (
    '00000000-0000-0000-0000-000000000000',
    '${row.id}',
    'authenticated',
    'authenticated',
    ${text(row.email)},
    crypt('InternPortal!2026', gen_salt('bf')),
    now(),
    '${JSON.stringify({ provider: 'email', providers: ['email'] })}'::jsonb,
    ${json({ name: row.name })},
    now(),
    now(),
    '',
    '',
    '',
    ''
  )`,
  )
  .join(',\n');

const identityValues = demoUsers
  .map(
    (row) => `  (
    gen_random_uuid(),
    '${row.id}',
    '${row.id}',
    ${json({ sub: row.id, email: row.email })}::jsonb,
    'email',
    now(),
    now(),
    now()
  )`,
  )
  .join(',\n');

const sql = `-- Generated from src/lib/seed.ts by scripts/build-supabase-seed.mjs.
-- Demo accounts all use the password: InternPortal!2026
-- Change or delete these accounts before using this seed outside a demo project.
-- The seed is idempotent and safe to re-run in a dev project.

begin;

-- 1. Role catalogue -----------------------------------------------------------
${insert('roles', roleRows, ['id', 'name', 'label', 'description', 'permissions'], `on conflict (id) do update set
  name = excluded.name,
  label = excluded.label,
  description = excluded.description,
  permissions = excluded.permissions`)}
-- 2. Demo auth accounts -------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
values
${authValues}
on conflict (id) do nothing;

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
values
${identityValues}
on conflict do nothing;

-- 3. Profiles and roles -------------------------------------------------------
${insertMapped(
  'profiles',
  db.users,
  {
    id: (value) => `${text(userIds.get(value))}::uuid`,
    name: text,
    email: text,
    team_id: (value) => (value ? `${text(team(value))}::uuid` : 'null'),
    title: (value) => text(value ?? 'Team member'),
    active: bool,
    avatar_url: (value) => (value ? text(value) : 'null'),
    bio: (value) => (value ? text(value) : 'null'),
    location: (value) => (value ? text(value) : 'null'),
  },
  `on conflict (id) do update set
  name = excluded.name,
  email = excluded.email,
  title = excluded.title,
  active = excluded.active,
  bio = excluded.bio,
  location = excluded.location`,
)}
${insertMapped(
  'user_roles',
  db.users,
  {
    user_id: (_value, row) => `${text(user(row.id))}::uuid`,
    role: (_value, row) => text(row.role_id),
  },
  `on conflict (user_id) do update set role = excluded.role`,
)}
-- 4. Teams (lead references a profile) ---------------------------------------
${insertMapped(
  'teams',
  db.teams,
  {
    id: (value) => `${text(team(value))}::uuid`,
    name: text,
    lead_id: (value) => `${text(user(value))}::uuid`,
  },
  `on conflict (id) do update set name = excluded.name, lead_id = excluded.lead_id`,
)}
${insertMapped(
  'profiles',
  db.users.filter((row) => row.team_id),
  {
    id: (value) => `${text(userIds.get(value))}::uuid`,
    team_id: (value) => `${text(team(value))}::uuid`,
  },
  `on conflict (id) do update set team_id = excluded.team_id`,
)}
-- 5. Interns and skills ------------------------------------------------------
${insertMapped(
  'interns',
  db.interns,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    mentor_id: (value) => `${text(user(value))}::uuid`,
    start_date: (value) => `${text(value)}::date`,
    end_date: (value) => `${text(value)}::date`,
    focus_area: text,
  },
  `on conflict (id) do update set mentor_id = excluded.mentor_id, focus_area = excluded.focus_area`,
)}
${insertMapped(
  'intern_skills',
  db.intern_skills,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    skill: text,
    level: text,
    evidence_url: (value) => (value ? text(value) : 'null'),
  },
  `on conflict (id) do update set skill = excluded.skill, level = excluded.level`,
)}
-- 6. Projects and milestones -------------------------------------------------
${insertMapped(
  'projects',
  db.projects,
  {
    id: (value) => `${text(project(value))}::uuid`,
    name: text,
    code: text,
    goal: text,
    scope_in: text,
    scope_out: text,
    lead_id: (value) => `${text(user(value))}::uuid`,
    status: text,
  },
  `on conflict (id) do update set name = excluded.name, status = excluded.status, goal = excluded.goal`,
)}
${insertMapped(
  'project_members',
  db.project_members,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    project_id: (value) => `${text(project(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    role: text,
  },
  `on conflict (id) do update set role = excluded.role`,
)}
${insertMapped(
  'milestones',
  db.milestones,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    project_id: (value) => `${text(project(value))}::uuid`,
    title: text,
    due_date: (value) => `${text(value)}::date`,
    deliverable: text,
    status: text,
  },
  `on conflict (id) do update set status = excluded.status, due_date = excluded.due_date`,
)}
-- 7. Tasks -------------------------------------------------------------------
${insertMapped(
  'tasks',
  db.tasks,
  {
    id: text,
    project_id: (value) => `${text(project(value))}::uuid`,
    title: text,
    description: (value) => (value ? text(value) : 'null'),
    assignee_id: (value) => `${text(user(value))}::uuid`,
    mentor_id: (value) => `${text(user(value))}::uuid`,
    priority: text,
    status: text,
    due_date: (value) => `${text(value)}::date`,
    deliverable: (value) => (value ? text(value) : 'null'),
    definition_of_done: (value) => (value ? text(value) : 'null'),
    ai_flags: json,
    blocked_reason: (value) => (value ? text(value) : 'null'),
    blocker_owner_id: (value) => (value ? `${text(user(value))}::uuid` : 'null'),
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
    updated_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do update set
  title = excluded.title,
  status = excluded.status,
  priority = excluded.priority,
  due_date = excluded.due_date,
  ai_flags = excluded.ai_flags`,
)}
${insertMapped(
  'task_dependencies',
  db.dependencies,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    task_id: text,
    depends_on_task_id: text,
  },
  `on conflict (id) do update set task_id = excluded.task_id, depends_on_task_id = excluded.depends_on_task_id`,
)}
${insertMapped(
  'task_comments',
  db.task_comments,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    task_id: text,
    user_id: (value) => `${text(user(value))}::uuid`,
    body: text,
    created_at: (value) => `${text(value)}::timestamptz`,
  },
  `on conflict (id) do nothing`,
)}
-- 8. Calendar, resources, onboarding and policies ----------------------------
${insertMapped(
  'events',
  db.events,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    title: text,
    type: text,
    start_at: (value) => `${text(value)}::timestamptz`,
    end_at: (value) => (value ? `${text(value)}::timestamptz` : 'null'),
    owner_id: (value) => `${text(user(value))}::uuid`,
    location: (value) => (value ? text(value) : 'null'),
    description: (value) => (value ? text(value) : 'null'),
  },
  `on conflict (id) do update set title = excluded.title, start_at = excluded.start_at`,
)}
${insertMapped(
  'resources',
  db.resources,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    title: text,
    type: text,
    url_or_body: text,
    owner_id: (value) => `${text(user(value))}::uuid`,
    approved: bool,
    tags: (value) => textArray(value),
    updated_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do update set title = excluded.title, approved = excluded.approved`,
)}
${insertMapped(
  'faqs',
  db.faqs,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    question: text,
    answer: text,
    approved: bool,
    owner_id: (value) => `${text(user(value))}::uuid`,
  },
  `on conflict (id) do update set question = excluded.question, approved = excluded.approved`,
)}
${insertMapped(
  'onboarding_checklists',
  db.onboarding_checklists,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    batch_id: text,
    phase: text,
    step: text,
    owner_id: (value) => `${text(user(value))}::uuid`,
    done: bool,
    due_date: (value) => `${text(value)}::date`,
    position: num,
  },
  `on conflict (id) do update set done = excluded.done, due_date = excluded.due_date`,
)}
${insertMapped(
  'policies',
  db.policies,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    title: text,
    body: text,
    version: text,
    approved: bool,
    owner_id: (value) => `${text(user(value))}::uuid`,
  },
  `on conflict (id) do update set title = excluded.title, body = excluded.body, version = excluded.version`,
)}
-- 9. Reports, notes, feedback and announcements ------------------------------
${insertMapped(
  'reports',
  db.reports,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    week_of: (value) => `${text(value)}::date`,
    done: text,
    in_progress: text,
    next_week: text,
    blockers: text,
    hours: num,
    ai_draft_reviewed_by: (value) => (value ? `${text(user(value))}::uuid` : 'null'),
    status: text,
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
    updated_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do update set status = excluded.status, updated_at = excluded.updated_at`,
)}
${insertMapped(
  'meeting_notes',
  db.meeting_notes,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    date: (value) => `${text(value)}::date`,
    title: text,
    attendees: (value) => uuidArray(value),
    discussion: text,
    decisions: text,
    action_items: text,
    ai_summary_confirmed_by: (value) => (value ? `${text(user(value))}::uuid` : 'null'),
    created_by: (value) => `${text(user(value))}::uuid`,
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do nothing`,
)}
${insertMapped(
  'feedback',
  db.feedback,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    from_user_id: (value) => `${text(user(value))}::uuid`,
    period: text,
    strengths: text,
    improvements: text,
    support: text,
    goal: text,
    visibility: text,
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do nothing`,
)}
${insertMapped(
  'announcements',
  db.announcements,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    title: text,
    body: text,
    published_at: (value) => `${text(value)}::timestamptz`,
    author_id: (value) => `${text(user(value))}::uuid`,
    tag: text,
    pinned: bool,
  },
  `on conflict (id) do update set title = excluded.title, pinned = excluded.pinned`,
)}
-- 10. AI, audit and sync ------------------------------------------------------
${insertMapped(
  'ai_prompts',
  db.ai_prompts,
  {
    id: (value) => `${text(prompt(value))}::uuid`,
    feature: text,
    prompt_template: text,
    created_by: (value) => `${text(user(value))}::uuid`,
  },
  `on conflict (id) do update set prompt_template = excluded.prompt_template`,
)}
${insertMapped(
  'ai_outputs',
  db.ai_outputs,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    prompt_id: (value) => (value ? `${text(prompt(value))}::uuid` : 'null'),
    feature: text,
    user_id: (value) => `${text(user(value))}::uuid`,
    output: text,
    sources: json,
    reviewed_by: (value) => (value ? `${text(user(value))}::uuid` : 'null'),
    decision: text,
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do update set decision = excluded.decision, reviewed_by = excluded.reviewed_by`,
)}
${insertMapped(
  'audit_log',
  db.audit_log,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    actor_id: (value) => (value ? `${text(user(value))}::uuid` : 'null'),
    action: text,
    table_name: text,
    record_id: (value, row) =>
      row.table_name === 'tasks' ? text(value) : text(uuid(value)),
    at: (value) => `${text(value)}::timestamptz`,
  },
  `on conflict (id) do nothing`,
)}
${insertMapped(
  'sync_status',
  db.sync_status,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    table_name: text,
    last_synced_at: (value) => `${text(value)}::timestamptz`,
    status: text,
    error: (value) => (value ? text(value) : 'null'),
    row_count: num,
  },
  `on conflict (table_name) do update set status = excluded.status, row_count = excluded.row_count, last_synced_at = excluded.last_synced_at`,
)}
-- 11. Notifications -----------------------------------------------------------
${insertMapped(
  'notifications',
  db.notifications,
  {
    id: (value) => `${text(notif(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    type: text,
    subject: text,
    body_html: text,
    payload: json,
    status: text,
    scheduled_at: (value) => `${text(value)}::timestamptz`,
    sent_at: (value) => (value ? `${text(value)}::timestamptz` : 'null'),
    attempts: num,
    error: (value) => (value ? text(value) : 'null'),
    created_at: (value) => (value ? `${text(value)}::timestamptz` : 'now()'),
  },
  `on conflict (id) do nothing`,
)}
${insertMapped(
  'notification_preferences',
  db.notification_preferences,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    user_id: (value) => `${text(user(value))}::uuid`,
    email_enabled: bool,
    digest_frequency: text,
    types: json,
    quiet_hours: text,
  },
  `on conflict (user_id) do update set
  email_enabled = excluded.email_enabled,
  digest_frequency = excluded.digest_frequency,
  types = excluded.types,
  quiet_hours = excluded.quiet_hours`,
)}
${insertMapped(
  'notification_log',
  db.notification_log,
  {
    id: (value) => `${text(uuid(value))}::uuid`,
    notification_id: (value) => `${text(notif(value))}::uuid`,
    provider_message_id: (value) => (value ? text(value) : 'null'),
    status: text,
    error: (value) => (value ? text(value) : 'null'),
    at: (value) => `${text(value)}::timestamptz`,
  },
  `on conflict (id) do nothing`,
)}
commit;
`;

mkdirSync(path.join(root, 'supabase'), { recursive: true });
writeFileSync(path.join(root, 'supabase', 'seed.sql'), sql, 'utf8');
console.log(`Wrote supabase/seed.sql (${sql.length.toLocaleString()} characters)`);
