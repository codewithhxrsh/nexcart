import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  initialized: boolean;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  logout: () => Promise<void>;
}

function toUser(profile: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): User {
  const meta = profile.user_metadata ?? {};
  const name = typeof meta.full_name === 'string' && meta.full_name
    ? meta.full_name
    : (profile.email?.split('@')[0] ?? 'Shopper');
  return {
    id: profile.id,
    email: profile.email ?? '',
    name,
    role: (meta.role as User['role']) ?? 'USER',
    companyName: typeof meta.company_name === 'string' ? meta.company_name : undefined,
    avatarUrl: typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined,
  };
}

let authListener: { data: { subscription: { unsubscribe: () => void } } } | null = null;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('nexcart_token') : null,
  initialized: false,

  init: async () => {
    if (!isSupabaseConfigured) return;

    const applySession = (session: { access_token: string; user: unknown } | null) => {
      if (session?.user) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        set({ user: toUser(session.user as any), token: session.access_token });
        if (typeof window !== 'undefined') localStorage.setItem('nexcart_token', session.access_token);
      } else {
        set({ user: null, token: null });
        if (typeof window !== 'undefined') localStorage.removeItem('nexcart_token');
      }
    };

    // Restore existing session
    const { data } = await supabase.auth.getSession();
    applySession(data.session);

    if (!authListener) {
      authListener = supabase.auth.onAuthStateChange((_event, session) => {
        applySession(session);
      });
    }

    set({ initialized: true });
  },

  signIn: async (email, password) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_* env vars.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return {};
  },

  signUp: async (name, email, password) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_* env vars.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) return { error: error.message };
    const needsConfirmation = Boolean(data.session === null);
    return { needsConfirmation };
  },

  logout: async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    if (typeof window !== 'undefined') localStorage.removeItem('nexcart_token');
    set({ user: null, token: null });
  },
}));
