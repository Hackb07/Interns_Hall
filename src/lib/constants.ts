import type { TaskPriority, TaskStatus } from '@/types/db';

export const APP_NAME = "SusKbs's interns Hall";
export const BATCH = {
  id: 'batch-2026b',
  name: 'Winter 2026 cohort',
  start: '2026-11-09',
  end: '2027-01-29',
  midpoint: '2026-12-18',
  demoDay: '2026-12-10',
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; className: string; dot: string }
> = {
  P0: {
    label: 'P0 critical',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
  P1: {
    label: 'P1 high',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
  },
  P2: {
    label: 'P2 normal',
    className: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
  },
  P3: {
    label: 'P3 nice-to-have',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
  },
};

export const STATUS_META: Record<
  TaskStatus,
  { dot: string; className: string; columnClass: string }
> = {
  Backlog: {
    dot: 'bg-slate-400',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    columnClass: 'border-slate-200',
  },
  'To Do': {
    dot: 'bg-sky-500',
    className: 'bg-sky-50 text-sky-700 ring-sky-200',
    columnClass: 'border-sky-200',
  },
  'In Progress': {
    dot: 'bg-brand-500',
    className: 'bg-brand-50 text-brand-700 ring-brand-200',
    columnClass: 'border-brand-200',
  },
  'In Review': {
    dot: 'bg-violet-500',
    className: 'bg-violet-50 text-violet-700 ring-violet-200',
    columnClass: 'border-violet-200',
  },
  Blocked: {
    dot: 'bg-rose-500',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    columnClass: 'border-rose-200',
  },
  Done: {
    dot: 'bg-emerald-500',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    columnClass: 'border-emerald-200',
  },
};

export const EVENT_META: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  standup: { label: 'Standup', className: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
  review: {
    label: 'Review',
    className: 'bg-violet-50 text-violet-700',
    dot: 'bg-violet-500',
  },
  demo: { label: 'Demo', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  one_on_one: {
    label: '1:1',
    className: 'bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  onboarding: {
    label: 'Onboarding',
    className: 'bg-brand-50 text-brand-700',
    dot: 'bg-brand-500',
  },
  deadline: {
    label: 'Deadline',
    className: 'bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
  },
  holiday: {
    label: 'Holiday',
    className: 'bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
  workshop: {
    label: 'Workshop',
    className: 'bg-lime-50 text-lime-700',
    dot: 'bg-lime-500',
  },
};

export const RESOURCE_TYPE_META: Record<string, { label: string; icon: string }> = {
  doc: { label: 'Doc', icon: 'FileText' },
  guide: { label: 'Guide', icon: 'BookOpen' },
  link: { label: 'Link', icon: 'Link2' },
  repo: { label: 'Repo', icon: 'Github' },
  video: { label: 'Video', icon: 'Play' },
  template: { label: 'Template', icon: 'Copy' },
};

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  task_assigned: 'Task assigned',
  task_due_soon: 'Task due soon',
  task_overdue: 'Task overdue',
  review_requested: 'Review requested',
  review_feedback: 'Review feedback',
  blocker_escalated: 'Blocker escalated',
  onboarding_step: 'Onboarding step',
  weekly_digest: 'Weekly digest',
  meeting_reminder: 'Meeting reminder',
  milestone_demo: 'Milestone demo',
  announcement_published: 'Announcement',
  ai_report_ready: 'AI report ready',
};

export const CRITICAL_NOTIFICATION_TYPES = new Set([
  'task_assigned',
  'task_due_soon',
  'task_overdue',
  'review_requested',
  'review_feedback',
  'blocker_escalated',
]);

export const AI_DISCLAIMER = 'AI-generated — review needed';

export const PENDING_APPROVAL_DECISIONS = ['pending'];

export const DEMO_STORAGE_KEY = 'intern-portal.demo.db.v1';
export const AUTH_STORAGE_KEY = 'intern-portal.demo.auth.v1';
