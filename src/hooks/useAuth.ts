import { useState, useEffect } from 'react';
import { Models } from 'appwrite';
import { account, appwriteHelpers } from '@/lib/appwrite';

export interface AppUser {
  $id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'editor' | 'viewer' | 'custom';
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export function useAuth() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already logged in
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      setLoading(true);
      const currentUser = await account.get();
      await loadUserProfile(currentUser.$id);
    } catch (err) {
      // User not logged in
      setUser(null);
      setLoading(false);
    }
  };

  const loadUserProfile = async (userId: string) => {
    try {
      const userData = await appwriteHelpers.getUserProfile(userId);
      
      // Transform Appwrite user data to our AppUser format
      const appUser: AppUser = {
        $id: userData.$id,
        email: userData.email,
        full_name: userData.full_name || userData.email.split('@')[0],
        role: userData.role || 'viewer',
        is_active: userData.is_active !== false,
        last_login: userData.last_login,
        created_at: userData.$createdAt,
        updated_at: userData.$updatedAt
      };

      setUser(appUser);
      setError(null);
      
      // Update last login
      await appwriteHelpers.updateUserProfile(userId, {
        last_login: new Date().toISOString()
      });
    } catch (err) {
      console.error('Error loading user profile:', err);
      setError('Failed to load user profile');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await account.createEmailPasswordSession(email, password);
      const currentUser = await account.get();
      await loadUserProfile(currentUser.$id);
      
      return { data: currentUser, error: null };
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
      // Create account
      await account.create('unique()', email, password, fullName || email.split('@')[0]);
      
      // Create user profile in database
      const currentUser = await account.get();
      await appwriteHelpers.updateUserProfile(currentUser.$id, {
        email,
        full_name: fullName || email.split('@')[0],
        role: 'viewer',
        is_active: true,
        created_at: new Date().toISOString()
      });

      // Sign in automatically
      await account.createEmailPasswordSession(email, password);
      await loadUserProfile(currentUser.$id);
      
      return { data: currentUser, error: null };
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
      await account.deleteSession('current');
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
      const updatedUser = await appwriteHelpers.updateUserProfile(user.$id, updates);
      
      // Update local user state
      setUser(prev => prev ? { ...prev, ...updates } : null);
      return { data: updatedUser, error: null };
    } catch (err: any) {
      const errorMessage = err?.message || 'An unexpected error occurred';
      setError(errorMessage);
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
  };
}
