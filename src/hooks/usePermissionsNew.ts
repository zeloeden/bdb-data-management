import { useState, useEffect } from 'react';
import { SimpleUser } from '@/hooks/useSimpleAuth';
import { supabaseHelpers } from '@/lib/supabase';

export interface SectionPermission {
  section_name: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
  permission_type?: 'view' | 'edit' | 'admin';
}

export function usePermissions(user?: SimpleUser | null) {
  const [permissions, setPermissions] = useState<Record<string, SectionPermission>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setPermissions({});
      return;
    }

    loadUserPermissions();
  }, [user]);

  const loadUserPermissions = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Superadmin and Admin have full access
      if (user.role === 'superadmin' || user.role === 'admin') {
        const adminPermissions: Record<string, SectionPermission> = {};
        const defaultSections = [
          'general-ledger', 'wordpress', 'google-accounts', 'icloud', 
          'mobile-phones', 'notes', 'domains', 'emails', 'chatgpt',
          'fingerprint-data', 'microsoft-accounts', 'social-media', 'users-database',
          'subscriptions'
        ];
        
        defaultSections.forEach(section => {
          adminPermissions[section] = {
            section_name: section.replace(/-/g, ' '),
            can_view: true,
            can_edit: true,
            can_delete: true,
            permission_type: 'admin'
          };
        });
        
        setPermissions(adminPermissions);
        return;
      }

      // Load granular permissions for regular users
      const { data, error } = await supabaseHelpers.supabase
        .from('user_permissions')
        .select(`
          permission_type,
          sections!user_permissions_section_id_fkey(name, id)
        `)
        .eq('user_id', user.id);

      if (error) {
        console.error('Error loading permissions:', error);
        return;
      }

      const userPermissions: Record<string, SectionPermission> = {};
      
      if (data) {
        data.forEach(permission => {
          const sectionName = permission.sections?.name?.toLowerCase().replace(/\s+/g, '-') || '';
          const permType = permission.permission_type;
          
          userPermissions[sectionName] = {
            section_name: permission.sections?.name || '',
            can_view: permType === 'view' || permType === 'edit' || permType === 'admin',
            can_edit: permType === 'edit' || permType === 'admin',
            can_delete: permType === 'admin',
            permission_type: permType
          };
        });
      }

      setPermissions(userPermissions);

    } catch (error) {
      console.error('Error loading permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const canView = (sectionName: string): boolean => {
    if (!user) return false;
    
    // Superadmin and admin can see everything
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_view || false;
  };

  const canEdit = (sectionName: string): boolean => {
    if (!user) return false;
    
    // Superadmin and admin can edit everything
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_edit || false;
  };

  const canDelete = (sectionName: string): boolean => {
    if (!user) return false;
    
    // Superadmin and admin can delete everything
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_delete || false;
  };

  const canManageUsers = (): boolean => {
    return user?.role === 'superadmin' || user?.role === 'admin' || false;
  };

  const canManagePermissions = (): boolean => {
    return user?.role === 'superadmin' || user?.role === 'admin' || false;
  };

  const getPermissionType = (sectionName: string): 'view' | 'edit' | 'admin' | null => {
    if (!user) return null;
    
    // Superadmin and admin have admin permissions
    if (user.role === 'superadmin' || user.role === 'admin') return 'admin';
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.permission_type || null;
  };

  return {
    permissions,
    loading,
    canView,
    canEdit,
    canDelete,
    canManageUsers,
    canManagePermissions,
    getPermissionType,
    loadUserPermissions
  };
}
