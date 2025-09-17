import { useState, useEffect, useCallback } from 'react';
import { strapiAuth, strapiAPI } from '../lib/strapi';

interface User {
  id: number;
  username: string;
  email: string;
  confirmed: boolean;
  blocked: boolean;
  role: {
    id: number;
    name: string;
    description: string;
    type: string;
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useStrapiAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true
  });

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = () => {
      const token = strapiAuth.getToken();
      const user = strapiAuth.getCurrentUser();
      
      setAuthState({
        user,
        token,
        isAuthenticated: !!token,
        isLoading: false
      });
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const { jwt, user } = await strapiAuth.login(identifier, password);
      
      setAuthState({
        user,
        token: jwt,
        isAuthenticated: true,
        isLoading: false
      });

      return { success: true, user, token: jwt };
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error };
    }
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const { jwt, user } = await strapiAuth.register(username, email, password);
      
      setAuthState({
        user,
        token: jwt,
        isAuthenticated: true,
        isLoading: false
      });

      return { success: true, user, token: jwt };
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error };
    }
  }, []);

  const logout = useCallback(() => {
    strapiAuth.logout();
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false
    });
  }, []);

  const refreshUser = useCallback(async () => {
    if (!authState.isAuthenticated) return;

    try {
      // You might want to implement a user profile endpoint in Strapi
      // For now, we'll just use the stored user data
      const user = strapiAuth.getCurrentUser();
      if (user) {
        setAuthState(prev => ({ ...prev, user }));
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  }, [authState.isAuthenticated]);

  return {
    ...authState,
    login,
    register,
    logout,
    refreshUser
  };
};

// Hook for Strapi API operations
export const useStrapiAPI = () => {
  const { isAuthenticated } = useStrapiAuth();

  const getSections = useCallback(async () => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.getSections();
  }, [isAuthenticated]);

  const getAccountRecords = useCallback(async (sectionId?: string) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.getAccountRecords(sectionId);
  }, [isAuthenticated]);

  const createAccountRecord = useCallback(async (data: any) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.createAccountRecord(data);
  }, [isAuthenticated]);

  const updateAccountRecord = useCallback(async (id: string, data: any) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.updateAccountRecord(id, data);
  }, [isAuthenticated]);

  const deleteAccountRecord = useCallback(async (id: string) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.deleteAccountRecord(id);
  }, [isAuthenticated]);

  const searchRecords = useCallback(async (query: string, sectionId?: string) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.searchRecords(query, sectionId);
  }, [isAuthenticated]);

  const uploadFile = useCallback(async (file: File, folder?: string) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.uploadFile(file, folder);
  }, [isAuthenticated]);

  const logActivity = useCallback(async (action: string, section: string, details: string, metadata?: any) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    return await strapiAPI.logActivity(action, section, details, metadata);
  }, [isAuthenticated]);

  return {
    getSections,
    getAccountRecords,
    createAccountRecord,
    updateAccountRecord,
    deleteAccountRecord,
    searchRecords,
    uploadFile,
    logActivity
  };
};
