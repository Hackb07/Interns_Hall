import type { RoleName } from '@/types/db';

export type Capability =
  | 'manage_program'
  | 'manage_people'
  | 'manage_projects'
  | 'manage_tasks'
  | 'review_tasks'
  | 'manage_resources'
  | 'manage_reports'
  | 'give_feedback'
  | 'manage_ai'
  | 'manage_data'
  | 'toggle_onboarding'
  | 'publish_announcements';

const CAPABILITIES: Record<Capability, RoleName[]> = {
  manage_program: ['coordinator'],
  manage_people: ['coordinator', 'hr'],
  manage_projects: ['coordinator', 'team_lead'],
  manage_tasks: ['coordinator', 'mentor', 'team_lead', 'data_admin'],
  review_tasks: ['coordinator', 'mentor', 'team_lead', 'data_admin'],
  manage_resources: ['coordinator', 'team_lead', 'mentor'],
  manage_reports: ['coordinator', 'mentor', 'team_lead'],
  give_feedback: ['coordinator', 'mentor', 'team_lead'],
  manage_ai: ['coordinator', 'ai_owner'],
  manage_data: ['coordinator', 'data_admin'],
  toggle_onboarding: ['coordinator', 'hr', 'mentor'],
  publish_announcements: ['coordinator'],
};

export function can(role: RoleName | null | undefined, capability: Capability) {
  if (!role) return false;
  return CAPABILITIES[capability].includes(role);
}

export function canEditTask(
  role: RoleName | null | undefined,
  task: { assignee_id: string; mentor_id: string },
  userId: string | null | undefined,
) {
  if (!role || !userId) return false;
  if (can(role, 'manage_tasks')) return true;
  return role === 'intern' && task.assignee_id === userId;
}

export function canCommentOnTask(
  role: RoleName | null | undefined,
  task: { assignee_id: string; mentor_id: string },
  userId: string | null | undefined,
) {
  if (!role || !userId) return false;
  return (
    can(role, 'manage_tasks') ||
    task.assignee_id === userId ||
    task.mentor_id === userId
  );
}

export function canViewAdmin(role: RoleName | null | undefined) {
  return role === 'coordinator' || role === 'data_admin' || role === 'ai_owner';
}

export function canViewFeedback(
  role: RoleName | null | undefined,
  feedback: { user_id: string; from_user_id: string },
  userId: string | null | undefined,
) {
  if (!role || !userId) return false;
  if (role === 'coordinator' || role === 'mentor') return true;
  return feedback.user_id === userId || feedback.from_user_id === userId;
}

export function canViewReport(
  role: RoleName | null | undefined,
  report: { user_id: string },
  userId: string | null | undefined,
) {
  if (!role || !userId) return false;
  if (
    role === 'coordinator' ||
    role === 'mentor' ||
    role === 'team_lead' ||
    role === 'hr'
  )
    return true;
  return report.user_id === userId;
}

export const ACCESS_MATRIX = [
  {
    area: 'Home, Resources, Calendar',
    view: 'All members',
    edit: 'Coordinator, Team Leads',
  },
  {
    area: 'People directory',
    view: 'All members (limited fields)',
    edit: 'Coordinator, HR',
  },
  {
    area: 'Projects',
    view: 'Program members',
    edit: 'Project Lead, Mentors',
  },
  {
    area: 'Own tasks & reports',
    view: 'Assignee, Mentor, Coordinator',
    edit: 'Assignee, Mentor',
  },
  {
    area: 'Feedback',
    view: 'Intern, Mentor, Coordinator',
    edit: 'Mentor, Coordinator',
  },
  {
    area: 'AI Assistant',
    view: 'All members (permission-aware)',
    edit: 'AI Owner, Coordinator',
  },
  {
    area: 'Admin / Data Sync',
    view: 'Data Admin, Coordinator',
    edit: 'Data Administrator',
  },
  {
    area: 'Notification preferences',
    view: 'Owner, Coordinator',
    edit: 'Owner (own), Coordinator',
  },
];
