import { isSupabaseConfigured } from '@/lib/supabase';
import { LocalStore } from './local';
import { SupabaseStore } from './supabase';
import type { PortalStore } from './types';

let instance: PortalStore | null = null;

export function getStore(): PortalStore {
  if (!instance) {
    instance = isSupabaseConfigured ? new SupabaseStore() : new LocalStore();
  }
  return instance;
}

export const store = getStore();
export type { PortalStore } from './types';
