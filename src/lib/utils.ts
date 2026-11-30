import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from 'date-fns';
import type { RoleName } from '@/types/db';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(prefix = 'row') {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-rose-500',
  'bg-emerald-600',
  'bg-sky-600',
  'bg-amber-600',
  'bg-fuchsia-600',
  'bg-cyan-600',
  'bg-lime-600',
];

export function avatarGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function formatDate(value: string | null | undefined, pattern = 'MMM d') {
  if (!value) return '—';
  try {
    return format(parseISO(value), pattern);
  } catch {
    return value;
  }
}

export function formatDayMonth(value: string) {
  return formatDate(value, 'EEE, MMM d');
}

export function formatDateTime(value: string) {
  return formatDate(value, 'MMM d, yyyy · h:mm a');
}

export function relativeTime(value: string) {
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true });
  } catch {
    return value;
  }
}

export function dueLabel(date: string) {
  if (!date) return 'No due date';
  const parsed = parseISO(date);
  if (isToday(parsed)) return 'Due today';
  if (isTomorrow(parsed)) return 'Due tomorrow';
  return `Due ${format(parsed, 'MMM d')}`;
}

export function isOverdue(date: string, status?: string) {
  if (!date || status === 'Done') return false;
  const today = format(new Date(), 'yyyy-MM-dd');
  return date < today;
}

export function daysUntil(date: string) {
  const target = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0);
}

export function truncate(value: string, length = 140) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isLeadership(role: RoleName) {
  return role === 'coordinator' || role === 'team_lead' || role === 'data_admin';
}

export function roleInitialsClass(role: RoleName) {
  switch (role) {
    case 'coordinator':
      return 'bg-brand-50 text-brand-700 ring-brand-200';
    case 'mentor':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'team_lead':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'hr':
      return 'bg-pink-50 text-pink-700 ring-pink-200';
    case 'ai_owner':
      return 'bg-violet-50 text-violet-700 ring-violet-200';
    case 'data_admin':
      return 'bg-sky-50 text-sky-700 ring-sky-200';
    default:
      return 'bg-slate-100 text-slate-600 ring-slate-200';
  }
}

export function sortByDateAsc<T>(rows: T[], pick: (row: T) => string) {
  return [...rows].sort((a, b) => pick(a).localeCompare(pick(b)));
}

export function sortByDateDesc<T>(rows: T[], pick: (row: T) => string) {
  return [...rows].sort((a, b) => pick(b).localeCompare(pick(a)));
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
