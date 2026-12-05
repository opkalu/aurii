import { useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/integrations/supabase/client';
import { AuthContext, type AuthActionResult } from './authContextDef';

function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (!error) {
        setSession(data.session);
      }
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [supabase]);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in this environment.' };
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error ? error.message : null };
    },
    [supabase],
  );

  const signUpWithPassword = useCallback(
    async (email: string, password: string, displayName: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in this environment.' };
      }
      const timezone = detectBrowserTimezone();
      const emailRedirectTo = `${window.location.origin}/auth/callback`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: {
            display_name: displayName,
            timezone,
          },
        },
      });
      if (error) {
        return { error: error.message };
      }
      return {
        error: null,
        needsEmailConfirmation: !data.session,
      };
    },
    [supabase],
  );

  const signInWithMagicLink = useCallback(
    async (email: string, redirectPath = '/'): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in this environment.' };
      }
      const emailRedirectTo = `${window.location.origin}/auth/callback?redirectTo=${encodeURIComponent(redirectPath)}`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo },
      });
      return { error: error ? error.message : null };
    },
    [supabase],
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured in this environment.' };
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      return { error: error ? error.message : null };
    },
    [supabase],
  );

  const signOut = useCallback(
    async (scope: 'local' | 'global' = 'local'): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: null };
      }
      const { error } = await supabase.auth.signOut({ scope });
      return { error: error ? error.message : null };
    },
    [supabase],
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        configured: isSupabaseConfigured,
        signInWithPassword,
        signUpWithPassword,
        signInWithMagicLink,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
