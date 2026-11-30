import type {
  AIAnswer,
  Database,
  Notification,
  RowOf,
  TableName,
  Task,
  User,
} from '@/types/db';
import { AUTH_STORAGE_KEY, DEMO_STORAGE_KEY } from '@/lib/constants';
import { createSeedDatabase } from '@/lib/seed';
import { nowIso, uid } from '@/lib/utils';
import { generateLocalAnswer } from '@/lib/ai';
import { attendanceDateKey, isWithinCheckInWindow } from '@/lib/attendance';
import { deepClone, nextTaskId, type PortalStore } from './types';

type Listener = () => void;

const NOTIFICATION_SILENT_TABLES = new Set<TableName>([
  'notifications',
  'notification_log',
  'audit_log',
  'sync_status',
]);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be unavailable (private mode, quota). The in-memory store still works.
  }
}

export class LocalStore implements PortalStore {
  mode = 'demo' as const;
  private db: Database;
  private currentUserId: string | null;
  private tableListeners = new Map<TableName, Set<Listener>>();
  private authListeners = new Set<(userId: string | null) => void>();

  constructor() {
    this.db = readStorage<Database | null>(DEMO_STORAGE_KEY, null) ?? createSeedDatabase();
    this.currentUserId = readStorage<string | null>(AUTH_STORAGE_KEY, null);
    // Seed rows added in newer versions are merged in without wiping local edits.
    const seed = createSeedDatabase();
    for (const key of Object.keys(seed) as TableName[]) {
      if (!Array.isArray(this.db[key])) {
        (this.db as unknown as Record<string, unknown>)[key] = (seed as unknown as Record<string, unknown>)[
          key
        ];
      }
    }
    this.persist();
  }

  async init() {
    this.persist();
  }

  getCurrentUserId() {
    return this.currentUserId;
  }

  private persist() {
    writeStorage(DEMO_STORAGE_KEY, this.db);
  }

  private emit(table: TableName) {
    this.tableListeners.get(table)?.forEach((listener) => listener());
  }

  private emitAuth() {
    this.authListeners.forEach((listener) => listener(this.currentUserId));
  }

  private actor(): string | null {
    return this.currentUserId;
  }

  private log(action: string, table_name: string, record_id: string) {
    if (table_name === 'audit_log') return;
    const entry: RowOf<'audit_log'> = {
      id: uid('aud'),
      actor_id: this.actor(),
      action,
      table_name,
      record_id,
      at: nowIso(),
    };
    this.db.audit_log.unshift(entry);
    this.emit('audit_log');
  }

  private touchSync(table: TableName) {
    if (!['tasks', 'events', 'announcements', 'resources', 'reports', 'notifications'].includes(table))
      return;
    const row = this.db.sync_status.find((status) => status.table_name === table);
    if (row) {
      row.last_synced_at = nowIso();
      row.row_count = Array.isArray(this.db[table]) ? this.db[table].length : row.row_count;
      if (row.status !== 'failed') {
        row.status = 'synced';
        row.error = null;
      }
      this.emit('sync_status');
    }
  }

  private queueNotification(
    values: Omit<Notification, 'id' | 'created_at' | 'status' | 'attempts' | 'sent_at' | 'error'> & {
      id?: string;
    },
  ) {
    const row: Notification = {
      id: values.id ?? uid('n'),
      created_at: nowIso(),
      status: 'queued',
      attempts: 0,
      sent_at: null,
      error: null,
      ...values,
    };
    this.db.notifications.unshift(row);
    this.emit('notifications');
  }

  private afterTaskWrite(
    next: Task,
    previous: { status?: Task['status']; assignee_id?: string } | null,
  ) {
    const assignee = this.db.users.find((user) => user.id === next.assignee_id);
    if (!previous || previous.assignee_id !== next.assignee_id) {
      this.queueNotification({
        user_id: next.assignee_id,
        type: 'task_assigned',
        subject: `New task assigned: ${next.title}`,
        body_html: `<p><strong>${next.id}</strong> is assigned to you. Due ${next.due_date}.</p>`,
        payload: { task_id: next.id, href: `/tasks?task=${next.id}` },
        scheduled_at: nowIso(),
      });
      if (assignee) {
        // Assignment notifications are critical and always queued.
      }
    }

    if (previous && previous.status !== next.status) {
      if (next.status === 'In Review') {
        this.queueNotification({
          user_id: next.mentor_id,
          type: 'review_requested',
          subject: `Review requested: ${next.title}`,
          body_html: `<p><strong>${next.id}</strong> moved to In Review.</p>`,
          payload: { task_id: next.id, href: `/tasks?task=${next.id}` },
          scheduled_at: nowIso(),
        });
      }
      if (next.status === 'Blocked') {
        const project = this.db.projects.find((row) => row.id === next.project_id);
        const recipients = new Set([next.mentor_id, project?.lead_id].filter(Boolean) as string[]);
        for (const recipient of recipients) {
          this.queueNotification({
            user_id: recipient,
            type: 'blocker_escalated',
            subject: `Blocker escalated: ${next.title}`,
            body_html: `<p><strong>${next.id}</strong> is blocked: ${
              next.blocked_reason ?? 'no reason recorded'
            }.</p>`,
            payload: { task_id: next.id, href: `/tasks?task=${next.id}` },
            scheduled_at: nowIso(),
          });
        }
      }
      if (next.status === 'Done' && this.actor() !== next.assignee_id) {
        this.queueNotification({
          user_id: next.assignee_id,
          type: 'review_feedback',
          subject: `Review completed: ${next.title}`,
          body_html: `<p><strong>${next.id}</strong> was approved and moved to Done.</p>`,
          payload: { task_id: next.id, href: `/tasks?task=${next.id}` },
          scheduled_at: nowIso(),
        });
      }
    }
    this.touchSync('tasks');
  }

  async signInDemo(userId: string) {
    const exists = this.db.users.some((user) => user.id === userId);
    if (!exists) throw new Error('Unknown demo account.');
    this.currentUserId = userId;
    writeStorage(AUTH_STORAGE_KEY, userId);
    this.emitAuth();
  }

  async signInWithEmail(email: string) {
    const user = this.db.users.find(
      (row) => row.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!user) {
      return {
        message:
          'Demo mode has no mail provider. Pick a demo account below, or configure Supabase to send a real magic link.',
      };
    }
    await this.signInDemo(user.id);
    return { message: `Signed in as ${user.name}.` };
  }

  async signOut() {
    this.currentUserId = null;
    writeStorage(AUTH_STORAGE_KEY, null);
    this.emitAuth();
  }

  subscribeAuth(callback: (userId: string | null) => void) {
    this.authListeners.add(callback);
    return () => {
      this.authListeners.delete(callback);
    };
  }

  async list<T extends TableName>(table: T): Promise<Array<RowOf<T>>> {
    return deepClone((this.db[table] ?? []) as Array<RowOf<T>>);
  }

  async insert<T extends TableName>(
    table: T,
    values: Partial<RowOf<T>> & { id?: string },
  ): Promise<RowOf<T>> {
    if (table === 'attendance') {
      const attendance = values as Partial<RowOf<'attendance'>>;
      if (attendance.user_id !== this.currentUserId) {
        throw new Error('You can only check in for your own account.');
      }
      if (!isWithinCheckInWindow()) {
        throw new Error('Check-in is available daily from 09:00 to 10:00 Asia/Kolkata.');
      }
      if (attendance.attendance_date !== attendanceDateKey()) {
        throw new Error('Attendance can only be recorded for today.');
      }
      if (this.db.attendance.some((row) => row.user_id === attendance.user_id && row.attendance_date === attendance.attendance_date)) {
        throw new Error('You have already checked in today.');
      }
    }

    const base = values as Partial<RowOf<T>>;
    let id = base.id;
    if (!id) {
      if (table === 'tasks') {
        id = nextTaskId(this.db.tasks.map((task) => task.id));
      } else {
        id = uid(table.slice(0, 3));
      }
    }
    const timestamp = nowIso();
    const row = {
      ...base,
      id,
      created_at: base.created_at ?? timestamp,
      updated_at: base.updated_at ?? timestamp,
    } as RowOf<T>;
    (this.db[table] as Array<RowOf<T>>).unshift(row);
    this.persist();
    this.emit(table);
    this.log('INSERT', table, id);
    if (!NOTIFICATION_SILENT_TABLES.has(table)) this.touchSync(table);

    if (table === 'tasks') {
      this.afterTaskWrite(row as unknown as Task, null);
    }

    if (table === 'announcements') {
      const announcement = row as unknown as RowOf<'announcements'>;
      for (const user of this.db.users.filter((candidate) => candidate.active)) {
        if (user.id === this.actor()) continue;
        this.queueNotification({
          user_id: user.id,
          type: 'announcement_published',
          subject: `New announcement: ${announcement.title}`,
          body_html: `<p>${announcement.body.slice(0, 180)}</p>`,
          payload: { announcement_id: announcement.id, href: '/' },
          scheduled_at: nowIso(),
        });
      }
    }

    return deepClone(row);
  }

  async update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<RowOf<T>>,
  ): Promise<RowOf<T>> {
    const rows = this.db[table] as Array<RowOf<T>>;
    const index = rows.findIndex((row) => row.id === id);
    if (index < 0) throw new Error(`Record ${id} not found in ${table}.`);
    const previous = deepClone(rows[index]);
    if (table === 'attendance') {
      const row = previous as RowOf<'attendance'>;
      const attendancePatch = patch as Partial<RowOf<'attendance'>>;
      if (row.user_id !== this.currentUserId) {
        throw new Error('You can only check out your own attendance.');
      }
      if (Object.keys(attendancePatch).some((key) => key !== 'check_out_at')) {
        throw new Error('Attendance identity and check-in time cannot be changed.');
      }
      if (row.check_out_at || !attendancePatch.check_out_at) {
        throw new Error('This attendance record has already been checked out.');
      }
      if (new Date(attendancePatch.check_out_at).getTime() <= new Date(row.check_in_at).getTime()) {
        throw new Error('Check-out must be later than check-in.');
      }
    }
    const next = {
      ...rows[index],
      ...patch,
      id,
      updated_at: nowIso(),
    } as RowOf<T>;
    rows[index] = next;
    this.persist();
    this.emit(table);
    this.log('UPDATE', table, id);
    if (!NOTIFICATION_SILENT_TABLES.has(table)) this.touchSync(table);

    if (table === 'tasks') {
      const task = next as unknown as Task;
      const prev = previous as unknown as Task;
      this.afterTaskWrite(task, {
        status: prev.status,
        assignee_id: prev.assignee_id,
      });
    }

    return deepClone(next);
  }

  async remove(table: TableName, id: string) {
    const rows = this.db[table] as Array<{ id: string }>;
    const index = rows.findIndex((row) => row.id === id);
    if (index >= 0) {
      rows.splice(index, 1);
      this.persist();
      this.emit(table);
      this.log('DELETE', table, id);
    }
  }

  subscribe(table: TableName, callback: () => void) {
    if (!this.tableListeners.has(table)) this.tableListeners.set(table, new Set());
    this.tableListeners.get(table)!.add(callback);
    return () => {
      this.tableListeners.get(table)?.delete(callback);
    };
  }

  async askAI(input: { question: string; userId: string; feature?: string }): Promise<AIAnswer> {
    const user: User | undefined = this.db.users.find((row) => row.id === input.userId);
    if (!user) throw new Error('Sign in before using the assistant.');
    const answer = generateLocalAnswer(this.db, user, input.question);
    const outputId = uid('ao');
    this.db.ai_outputs.unshift({
      id: outputId,
      prompt_id: null,
      feature: input.feature ?? answer.feature,
      user_id: user.id,
      output: answer.answer,
      sources: answer.sources,
      reviewed_by: null,
      decision: 'pending',
      created_at: nowIso(),
    });
    this.persist();
    this.emit('ai_outputs');
    this.log('INSERT', 'ai_outputs', outputId);
    return {
      outputId,
      answer: answer.answer,
      sources: answer.sources,
      feature: answer.feature,
    };
  }

  async resetDemoData() {
    this.db = createSeedDatabase();
    this.currentUserId = null;
    writeStorage(DEMO_STORAGE_KEY, this.db);
    writeStorage(AUTH_STORAGE_KEY, null);
    this.emitAuth();
    (Object.keys(this.db) as TableName[]).forEach((table) => this.emit(table));
  }
}
