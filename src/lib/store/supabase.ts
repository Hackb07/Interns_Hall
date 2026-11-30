import type {
  AIAnswer,
  Database,
  RowOf,
  TableName,
  User,
} from '@/types/db';
import { generateLocalAnswer } from '@/lib/ai';
import { supabase } from '@/lib/supabase';
import { uid } from '@/lib/utils';
import { deepClone, type PortalStore } from './types';

const TABLE_MAP: Record<TableName, string> = {
  users: 'portal_users',
  roles: 'roles',
  teams: 'teams',
  interns: 'interns',
  intern_skills: 'intern_skills',
  projects: 'projects',
  project_members: 'project_members',
  milestones: 'milestones',
  tasks: 'tasks',
  dependencies: 'task_dependencies',
  task_comments: 'task_comments',
  events: 'events',
  resources: 'resources',
  faqs: 'faqs',
  onboarding_checklists: 'onboarding_checklists',
  policies: 'policies',
  reports: 'reports',
  meeting_notes: 'meeting_notes',
  feedback: 'feedback',
  announcements: 'announcements',
  ai_prompts: 'ai_prompts',
  ai_outputs: 'ai_outputs',
  audit_log: 'audit_log',
  sync_status: 'sync_status',
  notifications: 'notifications',
  notification_preferences: 'notification_preferences',
  notification_log: 'notification_log',
  attendance: 'attendance',
};

function client() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

export class SupabaseStore implements PortalStore {
  mode = 'supabase' as const;
  private currentUserId: string | null = null;
  private authListeners = new Set<(userId: string | null) => void>();
  private authUnsubscribe: (() => void) | null = null;
  private channelCounter = 0;

  async init() {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    this.currentUserId = data.session?.user.id ?? null;
  }

  getCurrentUserId() {
    return this.currentUserId;
  }

  async signInDemo(): Promise<void> {
    throw new Error('Demo sign-in is only available when Supabase is not configured.');
  }

  async signInWithEmail(email: string) {
    const { error } = await client().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    return {
      message: `Magic link sent to ${email}. Open it on this device to finish signing in.`,
    };
  }

  async signOut() {
    await client().auth.signOut();
    this.currentUserId = null;
    this.authListeners.forEach((listener) => listener(null));
  }

  subscribeAuth(callback: (userId: string | null) => void) {
    this.authListeners.add(callback);
    callback(this.currentUserId);
    if (!this.authUnsubscribe && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        this.currentUserId = session?.user.id ?? null;
        this.authListeners.forEach((listener) => listener(this.currentUserId));
      });
      this.authUnsubscribe = () => data.subscription.unsubscribe();
    }
    return () => {
      this.authListeners.delete(callback);
    };
  }

  async list<T extends TableName>(table: T): Promise<Array<RowOf<T>>> {
    const { data, error } = await client().from(TABLE_MAP[table]).select('*');
    if (error) throw error;
    return deepClone((data ?? []) as Array<RowOf<T>>);
  }

  async insert<T extends TableName>(
    table: T,
    values: Partial<RowOf<T>> & { id?: string },
  ): Promise<RowOf<T>> {
    if (table === 'users') {
      const user = values as Partial<User>;
      const id = user.id ?? crypto.randomUUID();
      const profile = {
        id,
        name: user.name,
        email: user.email,
        team_id: user.team_id ?? null,
        title: user.title ?? 'Team member',
        active: user.active ?? true,
        location: user.location ?? null,
        bio: user.bio ?? null,
      };
      const { error: profileError } = await client().from('profiles').insert(profile);
      if (profileError) throw profileError;
      const { error: roleError } = await client()
        .from('user_roles')
        .insert({ user_id: id, role: user.role_id ?? 'intern' });
      if (roleError) throw roleError;
      const { data, error } = await client()
        .from('portal_users')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as RowOf<T>;
    }

    const { data, error } = await client()
      .from(TABLE_MAP[table])
      .insert(values)
      .select('*')
      .single();
    if (error) throw error;
    return data as RowOf<T>;
  }

  async update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<RowOf<T>>,
  ): Promise<RowOf<T>> {
    if (table === 'users') {
      const user = patch as Partial<User>;
      const profilePatch: Record<string, unknown> = {};
      for (const key of ['name', 'email', 'team_id', 'title', 'active', 'location', 'bio'] as const) {
        if (key in user) profilePatch[key] = user[key];
      }
      if (Object.keys(profilePatch).length) {
        const { error } = await client().from('profiles').update(profilePatch).eq('id', id);
        if (error) throw error;
      }
      if (user.role_id) {
        const { error } = await client()
          .from('user_roles')
          .upsert({ user_id: id, role: user.role_id }, { onConflict: 'user_id' });
        if (error) throw error;
      }
      const { data, error } = await client()
        .from('portal_users')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as RowOf<T>;
    }

    const { data, error } = await client()
      .from(TABLE_MAP[table])
      .update(patch as never)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as RowOf<T>;
  }

  async remove(table: TableName, id: string) {
    if (table === 'users') {
      const { error } = await client().from('profiles').delete().eq('id', id);
      if (error) throw error;
      return;
    }
    const { error } = await client().from(TABLE_MAP[table]).delete().eq('id', id);
    if (error) throw error;
  }

  subscribe(table: TableName, callback: () => void) {
    if (!supabase) return () => undefined;
    this.channelCounter += 1;
    const channel = supabase
      .channel(`portal-${table}-${this.channelCounter}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_MAP[table] },
        () => callback(),
      )
      .subscribe();
    return () => {
      if (supabase) void supabase.removeChannel(channel);
    };
  }

  async askAI(input: { question: string; userId: string; feature?: string }): Promise<AIAnswer> {
    try {
      const { data, error } = await client().functions.invoke('ai-assistant', {
        body: { question: input.question, feature: input.feature },
      });
      if (error) throw error;
      if (!data?.answer) throw new Error('The assistant returned no answer.');
      return {
        outputId: data.output_id ?? uid('ao'),
        answer: data.answer as string,
        sources: data.sources ?? [],
        feature: data.feature ?? input.feature ?? 'knowledge-search',
      };
    } catch (error) {
      // The assistant stays useful if the Edge Function is unavailable or not deployed:
      // fall back to a local, source-grounded answer using RLS-filtered rows.
      const tables: TableName[] = [
        'users',
        'resources',
        'faqs',
        'policies',
        'tasks',
        'events',
        'projects',
        'reports',
        'announcements',
        'onboarding_checklists',
      ];
      const entries = await Promise.all(
        tables.map(async (table) => [table, await this.list(table)] as const),
      );
      const db = Object.fromEntries(entries) as unknown as Database;
      const user = (db.users as User[]).find((row) => row.id === input.userId);
      if (!user) throw error;
      const local = generateLocalAnswer(db, user, input.question);
      let outputId = uid('ao');
      try {
        const inserted = await this.insert('ai_outputs', {
          prompt_id: null,
          feature: local.feature,
          user_id: user.id,
          output: local.answer,
          sources: local.sources,
          reviewed_by: null,
          decision: 'pending',
        } as never);
        outputId = inserted.id;
      } catch {
        // Read-only roles may not be allowed to write AI outputs; the answer is still returned.
      }
      return {
        outputId,
        answer: local.answer,
        sources: local.sources,
        feature: local.feature,
      };
    }
  }
}
