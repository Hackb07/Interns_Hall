export type RoleName =
  | 'intern'
  | 'mentor'
  | 'team_lead'
  | 'coordinator'
  | 'hr'
  | 'ai_owner'
  | 'data_admin';

export const ROLE_LABELS: Record<RoleName, string> = {
  intern: 'Intern',
  mentor: 'Mentor',
  team_lead: 'Team Lead',
  coordinator: 'Program Coordinator',
  hr: 'People / HR',
  ai_owner: 'AI Owner',
  data_admin: 'Data Administrator',
};

export interface BaseRow {
  id: string;
  created_at?: string;
  updated_at?: string;
}

export interface User extends BaseRow {
  name: string;
  email: string;
  role_id: RoleName;
  team_id: string | null;
  title: string;
  active: boolean;
  avatar_url?: string | null;
  bio?: string | null;
  location?: string | null;
}

export interface Role extends BaseRow {
  name: RoleName;
  label: string;
  description: string;
  permissions: string[];
}

export interface Team extends BaseRow {
  name: string;
  lead_id: string;
}

export interface Intern extends BaseRow {
  user_id: string;
  mentor_id: string;
  start_date: string;
  end_date: string;
  focus_area: string;
}

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export interface InternSkill extends BaseRow {
  user_id: string;
  skill: string;
  level: SkillLevel;
  evidence_url: string | null;
}

export type ProjectStatus = 'planning' | 'active' | 'at_risk' | 'completed';

export interface Project extends BaseRow {
  name: string;
  code: string;
  goal: string;
  scope_in: string;
  scope_out: string;
  lead_id: string;
  status: ProjectStatus;
}

export interface ProjectMember extends BaseRow {
  project_id: string;
  user_id: string;
  role: string;
}

export type MilestoneStatus = 'upcoming' | 'in_progress' | 'done';

export interface Milestone extends BaseRow {
  project_id: string;
  title: string;
  due_date: string;
  deliverable: string;
  status: MilestoneStatus;
}

export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3';

export type TaskStatus =
  | 'Backlog'
  | 'To Do'
  | 'In Progress'
  | 'In Review'
  | 'Blocked'
  | 'Done';

export const TASK_STATUSES: TaskStatus[] = [
  'Backlog',
  'To Do',
  'In Progress',
  'In Review',
  'Blocked',
  'Done',
];

export const TASK_PRIORITIES: TaskPriority[] = ['P0', 'P1', 'P2', 'P3'];

export type AIFlagKind = 'risk' | 'priority' | 'criteria' | 'dependency';

export interface AIFlag {
  kind: AIFlagKind;
  message: string;
  severity?: 'low' | 'medium' | 'high';
}

export interface Task extends BaseRow {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  assignee_id: string;
  mentor_id: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string;
  deliverable?: string;
  definition_of_done?: string;
  ai_flags: AIFlag[];
  blocked_reason?: string | null;
  blocker_owner_id?: string | null;
}

export interface TaskDependency extends BaseRow {
  task_id: string;
  depends_on_task_id: string;
}

export interface TaskComment extends BaseRow {
  task_id: string;
  user_id: string;
  body: string;
}

export type EventType =
  | 'standup'
  | 'review'
  | 'demo'
  | 'one_on_one'
  | 'onboarding'
  | 'deadline'
  | 'holiday'
  | 'workshop';

export interface PortalEvent extends BaseRow {
  title: string;
  type: EventType;
  start_at: string;
  end_at?: string | null;
  owner_id: string;
  location?: string;
  description?: string;
}

export type ResourceType = 'doc' | 'guide' | 'link' | 'repo' | 'video' | 'template';

export interface Resource extends BaseRow {
  title: string;
  type: ResourceType;
  url_or_body: string;
  owner_id: string;
  approved: boolean;
  tags: string[];
}

export interface Faq extends BaseRow {
  question: string;
  answer: string;
  approved: boolean;
  owner_id: string;
}

export interface OnboardingChecklist extends BaseRow {
  batch_id: string;
  phase: string;
  step: string;
  owner_id: string;
  done: boolean;
  due_date: string;
  position: number;
}

export interface Policy extends BaseRow {
  title: string;
  body: string;
  version: string;
  approved: boolean;
  owner_id: string;
}

export type ReportStatus = 'draft' | 'submitted' | 'reviewed';

export interface Report extends BaseRow {
  user_id: string;
  week_of: string;
  done: string;
  in_progress: string;
  next_week: string;
  blockers: string;
  hours: number;
  ai_draft_reviewed_by: string | null;
  status: ReportStatus;
}

export interface MeetingNote extends BaseRow {
  date: string;
  title: string;
  attendees: string[];
  discussion: string;
  decisions: string;
  action_items: string;
  ai_summary_confirmed_by: string | null;
  created_by: string;
}

export interface Feedback extends BaseRow {
  user_id: string;
  from_user_id: string;
  period: string;
  strengths: string;
  improvements: string;
  support: string;
  goal: string;
  visibility: 'private' | 'shared';
}

export interface Announcement extends BaseRow {
  title: string;
  body: string;
  published_at: string;
  author_id: string;
  tag: string;
  pinned: boolean;
}

export interface AIPrompt extends BaseRow {
  feature: string;
  prompt_template: string;
  created_by: string;
}

export type AISourceType =
  | 'resource'
  | 'faq'
  | 'policy'
  | 'task'
  | 'project'
  | 'event'
  | 'report';

export interface AISource {
  type: AISourceType;
  id: string;
  title: string;
  url?: string;
}

export type AIDecision = 'pending' | 'accepted' | 'edited' | 'rejected';

export interface AIOutput extends BaseRow {
  prompt_id: string | null;
  feature: string;
  user_id: string;
  output: string;
  sources: AISource[];
  reviewed_by: string | null;
  decision: AIDecision;
}

export interface AuditEntry extends BaseRow {
  actor_id: string | null;
  action: string;
  table_name: string;
  record_id: string;
  at: string;
}

export type SyncState = 'synced' | 'warning' | 'failed';

export interface SyncStatus extends BaseRow {
  table_name: string;
  last_synced_at: string;
  status: SyncState;
  error: string | null;
  row_count: number;
}

export type NotificationStatus = 'queued' | 'sent' | 'read' | 'failed';

export interface Notification extends BaseRow {
  user_id: string;
  type: string;
  subject: string;
  body_html: string;
  payload: Record<string, unknown>;
  status: NotificationStatus;
  scheduled_at: string;
  sent_at: string | null;
  attempts: number;
  error: string | null;
}

export interface NotificationPreference extends BaseRow {
  user_id: string;
  email_enabled: boolean;
  digest_frequency: 'daily' | 'weekly' | 'off';
  types: Record<string, boolean>;
  quiet_hours: string;
}

export interface NotificationLog extends BaseRow {
  notification_id: string;
  provider_message_id: string | null;
  status: string;
  error: string | null;
  at: string;
}

export interface Attendance extends BaseRow {
  user_id: string;
  attendance_date: string;
  check_in_at: string;
  check_out_at: string | null;
}

export interface Database {
  users: User[];
  roles: Role[];
  teams: Team[];
  interns: Intern[];
  intern_skills: InternSkill[];
  projects: Project[];
  project_members: ProjectMember[];
  milestones: Milestone[];
  tasks: Task[];
  dependencies: TaskDependency[];
  task_comments: TaskComment[];
  events: PortalEvent[];
  resources: Resource[];
  faqs: Faq[];
  onboarding_checklists: OnboardingChecklist[];
  policies: Policy[];
  reports: Report[];
  meeting_notes: MeetingNote[];
  feedback: Feedback[];
  announcements: Announcement[];
  ai_prompts: AIPrompt[];
  ai_outputs: AIOutput[];
  audit_log: AuditEntry[];
  sync_status: SyncStatus[];
  notifications: Notification[];
  notification_preferences: NotificationPreference[];
  notification_log: NotificationLog[];
  attendance: Attendance[];
}

export type TableName = keyof Database;
export type RowOf<T extends TableName> = Database[T][number];

export interface AIAnswer {
  outputId: string;
  answer: string;
  sources: AISource[];
  feature: string;
}
