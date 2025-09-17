import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, supabaseHelpers } from '@/lib/supabase';

export interface AppUser {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'editor' | 'viewer' | 'custom';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
  avatar_url?: string;
}

export function useSupabaseAuth() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already logged in
    checkUserSession();

    // Add timeout to prevent infinite loading
    const loadingTimeout = setTimeout(() => {
      if (loading) {
        console.warn('Auth loading timeout - setting loading to false');
        setLoading(false);
      }
    }, 5000);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      clearTimeout(loadingTimeout);
      
      if (event === 'SIGNED_IN' && session?.user) {
        await loadUserProfile(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(loadingTimeout);
    };
  }, []);

  const checkUserSession = async () => {
    try {
      setLoading(true);
      
      // Add timeout to prevent hanging
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Session check timeout')), 3000)
      );
      
      const { data: { session } } = await Promise.race([sessionPromise, timeoutPromise]) as any;
      
      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setLoading(false);
      }
    } catch (err) {
      console.error('Error checking session:', err);
      setUser(null);
      setLoading(false);
    }
  };

  const loadUserProfile = async (userId: string) => {
    try {
      const userData = await supabaseHelpers.getUserProfile(userId);
      
      if (userData) {
        // Transform Supabase user data to our AppUser format
        const appUser: AppUser = {
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name || userData.email.split('@')[0],
          role: userData.role || 'viewer',
          is_active: userData.is_active !== false,
          last_login: userData.last_login,
          created_at: userData.created_at,
          updated_at: userData.updated_at,
          avatar_url: userData.avatar_url
        };

        setUser(appUser);
        setError(null);
        
        // Update last login (don't await to avoid blocking)
        supabaseHelpers.updateUserProfile(userId, {
          last_login: new Date().toISOString()
        }).catch(err => console.warn('Failed to update last login:', err));
        
      } else {
        // User profile doesn't exist in our users table, create it
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          console.log('Creating user profile for:', authUser.email);
          
          // Don't recursively call loadUserProfile - just set basic user data
          const basicUser: AppUser = {
            id: authUser.id,
            email: authUser.email!,
            full_name: authUser.user_metadata?.full_name || authUser.email!.split('@')[0],
            role: 'viewer',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          setUser(basicUser);
          setError(null);
          
          // Try to create profile in background
          supabaseHelpers.updateUserProfile(authUser.id, {
            email: authUser.email!,
            full_name: basicUser.full_name,
            role: 'viewer',
            is_active: true
          }).catch(err => console.warn('Failed to create user profile:', err));
        }
      }
    } catch (err) {
      console.error('Error loading user profile:', err);
      setError('Failed to load user profile');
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
      
      // If input doesn't contain @, treat as username and find email
      if (!emailOrUsername.includes('@')) {
        console.log('Looking up username:', emailOrUsername);
        
        // Look up user by username in our users table
        const { data: userData, error: lookupError } = await supabase
          .from('users')
          .select('email')
          .ilike('full_name', `%${emailOrUsername}%`)
          .limit(1)
          .single();
        
        if (lookupError || !userData) {
          // Try exact match on full_name
          const { data: exactMatch } = await supabase
            .from('users')
            .select('email')
            .eq('full_name', emailOrUsername)
            .limit(1)
            .single();
          
          if (exactMatch) {
            email = exactMatch.email;
          } else {
            setError('Username not found. Please use your email address.');
            return { data: null, error: { message: 'Username not found' } };
          }
        } else {
          email = userData.email;
        }
      }

      // Add timeout to login attempt
      const loginPromise = supabase.auth.signInWithPassword({ email, password });
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Login timeout')), 10000)
      );
      
      const { data, error: authError } = await Promise.race([loginPromise, timeoutPromise]) as any;

      if (authError) {
        setError(authError.message);
        return { data: null, error: { message: authError.message } };
      }

      if (data.user) {
        // Quick profile load with timeout
        try {
          await Promise.race([
            loadUserProfile(data.user.id),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Profile load timeout')), 5000))
          ]);
        } catch (profileErr) {
          console.warn('Profile load warning:', profileErr);
          // Continue anyway with basic user data
          setUser({
            id: data.user.id,
            email: data.user.email!,
            full_name: data.user.user_metadata?.full_name || data.user.email!.split('@')[0],
            role: 'viewer',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
        
        return { data: data.user, error: null };
      }

      return { data: null, error: { message: 'Unknown error occurred' } };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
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
        // The database trigger should create the user profile automatically
        // But we'll load it once the user is confirmed
        return { data: data.user, error: null };
      }

      return { data: null, error: { message: 'Unknown error occurred' } };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      setError(errorMessage);
      return { data: null, error: { message: errorMessage } };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { error: authError } = await supabase.auth.signOut();
      
      if (authError) {
        setError(authError.message);
        return { error: { message: authError.message } };
      }

      setUser(null);
      return { error: null };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      setError(errorMessage);
      return { error: { message: errorMessage } };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<AppUser>) => {
    if (!user) return { error: { message: 'No user logged in' } };
    
    try {
      const updatedUser = await supabaseHelpers.updateUserProfile(user.id, updates);
      
      // Update local user state
      setUser(prev => prev ? { ...prev, ...updates } : null);
      return { data: updatedUser, error: null };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      setError(errorMessage);
      return { error: { message: errorMessage } };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email);
      
      if (authError) {
        return { error: { message: authError.message } };
      }

      return { error: null };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      return { error: { message: errorMessage } };
    }
  };

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
  };
}
