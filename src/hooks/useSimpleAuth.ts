import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface SimpleUser {
  id: string;
  email: string;
  full_name: string;
  role: 'superadmin' | 'admin' | 'editor' | 'viewer' | 'custom';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  permissions?: any[];
}

export function useSimpleAuth() {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Quick session check
    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          full_name: session.user.user_metadata?.full_name || session.user.email!.split('@')[0],
          role: 'admin',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: []
        });
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          full_name: session.user.user_metadata?.full_name || session.user.email!.split('@')[0],
          role: 'admin',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: []
        });
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Session check error:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (emailOrUsername: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      let email = emailOrUsername;
      
      // Username to email mapping
      if (!emailOrUsername.includes('@')) {
        const usernameMap: Record<string, string> = {
          'admin': 'admin@bdb.com',
          'omar.t': 'omar.t@bdb.com',
          'hayder.z': 'hayder.z@bdb.com', 
          'reda': 'reda@bdb.com',
          'testuser': 'user@test.com'
        };
        
        const mappedEmail = usernameMap[emailOrUsername.toLowerCase()];
        if (mappedEmail) {
          email = mappedEmail;
        } else {
          setError(`Username not found. Try: Omar.T, Hayder.Z, Reda, or admin`);
          return { data: null, error: { message: 'Username not found' } };
        }
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        setError(authError.message);
        return { data: null, error: { message: authError.message } };
      }

      // Load user role from database
      if (data.user) {
        try {
          const { data: userProfile } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();
          
          setUser({
            id: data.user.id,
            email: data.user.email!,
            full_name: userProfile?.full_name || data.user.user_metadata?.full_name || data.user.email!.split('@')[0],
            role: userProfile?.role || 'viewer',
            is_active: userProfile?.is_active !== false,
            created_at: userProfile?.created_at || new Date().toISOString(),
            updated_at: userProfile?.updated_at || new Date().toISOString(),
            permissions: []
          });
        } catch (profileErr) {
          // Fallback if profile loading fails
          setUser({
            id: data.user.id,
            email: data.user.email!,
            full_name: data.user.user_metadata?.full_name || data.user.email!.split('@')[0],
            role: 'viewer',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            permissions: []
          });
        }
        
        return { data: data.user, error: null };
      }

      return { data: null, error: { message: 'Login failed' } };
    } catch (err: any) {
      const errorMessage = err?.message || 'Login failed';
      setError(errorMessage);
      return { data: null, error: { message: errorMessage } };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || email.split('@')[0]
          }
        }
      });

      if (authError) {
        setError(authError.message);
        return { data: null, error: { message: authError.message } };
      }

      if (data.user) {
        // Set user immediately without waiting for confirmation
        setUser({
          id: data.user.id,
          email: data.user.email!,
          full_name: fullName || data.user.email!.split('@')[0],
          role: 'viewer',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: []
        });
        return { data: data.user, error: null };
      }

      return { data: null, error: { message: 'Signup failed' } };
    } catch (err: any) {
      const errorMessage = err?.message || 'Signup failed';
      setError(errorMessage);
      return { data: null, error: { message: errorMessage } };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      return { error: null };
    } catch (err: any) {
      return { error: { message: err.message } };
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut
  };
}
