import type { AIAnswer, RowOf, TableName } from '@/types/db';

export type StoreMode = 'demo' | 'supabase';

export interface PortalStore {
  mode: StoreMode;
  init(): Promise<void>;
  getCurrentUserId(): string | null;
  signInDemo(userId: string): Promise<void>;
  signInWithEmail(email: string): Promise<{ message: string }>;
  signOut(): Promise<void>;
  subscribeAuth(callback: (userId: string | null) => void): () => void;
  list<T extends TableName>(table: T): Promise<Array<RowOf<T>>>;
  insert<T extends TableName>(
    table: T,
    values: Partial<RowOf<T>> & { id?: string },
  ): Promise<RowOf<T>>;
  update<T extends TableName>(
    table: T,
    id: string,
    patch: Partial<RowOf<T>>,
  ): Promise<RowOf<T>>;
  remove(table: TableName, id: string): Promise<void>;
  subscribe(table: TableName, callback: () => void): () => void;
  askAI(input: { question: string; userId: string; feature?: string }): Promise<AIAnswer>;
  resetDemoData?(): Promise<void>;
}

export function deepClone<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

export function nextTaskId(ids: string[]) {
  const max = ids.reduce((current, id) => {
    const numeric = Number(id.replace(/[^0-9]/g, ''));
    return Number.isFinite(numeric) ? Math.max(current, numeric) : current;
  }, 100);
  return `INT-${max + 1}`;
}
