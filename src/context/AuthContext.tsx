import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { RoleName, User } from '@/types/db';
import { store } from '@/lib/store';

interface AuthContextValue {
  userId: string | null;
  user: User | null;
  role: RoleName | null;
  loading: boolean;
  demoMode: boolean;
  signInDemo: (userId: string) => Promise<void>;
  signInWithEmail: (email: string) => Promise<{ message: string }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(store.getCurrentUserId());
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async (id: string | null) => {
    if (!id) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const users = await store.list('users');
      setUser(users.find((row) => row.id === id) ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    store.init().then(() => {
      if (!mounted) return;
      setUserId(store.getCurrentUserId());
      void loadUser(store.getCurrentUserId());
    });
    const unsubscribe = store.subscribeAuth((id) => {
      if (!mounted) return;
      setUserId(id);
      void loadUser(id);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadUser]);

  const signInDemo = useCallback(async (id: string) => {
    setLoading(true);
    await store.signInDemo(id);
    setUserId(id);
    await loadUser(id);
  }, [loadUser]);

  const signInWithEmail = useCallback(async (email: string) => {
    return store.signInWithEmail(email);
  }, []);

  const signOut = useCallback(async () => {
    await store.signOut();
    setUserId(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    await loadUser(userId);
  }, [loadUser, userId]);

  const value = useMemo<AuthContextValue>(
    () => ({
      userId,
      user,
      role: user?.role_id ?? null,
      loading,
      demoMode: store.mode === 'demo',
      signInDemo,
      signInWithEmail,
      signOut,
      refreshUser,
    }),
    [userId, user, loading, signInDemo, signInWithEmail, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
