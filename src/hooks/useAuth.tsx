import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

type AuthContext = {
  user: User | null;
  role: 'user' | 'manager' | null;
  profile: any;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthCtx = createContext<AuthContext>({} as AuthContext);

export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'user' | 'manager' | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async (u: User) => {
    try {
      const [{ data: roles }, { data: prof }] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', u.id),
        supabase.from('profiles').select('*').eq('user_id', u.id).maybeSingle(),
      ]);
      setRole((roles?.[0]?.role as 'user' | 'manager') ?? 'user');
      setProfile(prof);
    } catch (err) {
      console.error('Error fetching user data:', err);
      setRole('user');
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchUserData(user);
  }, [user, fetchUserData]);

  useEffect(() => {
    let mounted = true;

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        // Use setTimeout to avoid Supabase auth deadlock
        setTimeout(async () => {
          if (!mounted) return;
          await fetchUserData(u);
          setLoading(false);
        }, 0);
      } else {
        setRole(null);
        setProfile(null);
        setLoading(false);
      }
    });

    // THEN check current session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await fetchUserData(u);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRole(null);
    setProfile(null);
  };

  return (
    <AuthCtx.Provider value={{ user, role, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthCtx.Provider>
  );
}
