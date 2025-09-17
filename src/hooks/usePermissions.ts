import { useState, useEffect } from 'react';
import { SimpleUser } from '@/hooks/useSimpleAuth';
import { supabaseHelpers } from '@/lib/supabase';

export interface SectionPermission {
  section_name: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export function usePermissions(user?: SimpleUser | null) {
  const [permissions, setPermissions] = useState<Record<string, SectionPermission>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setPermissions({});
      return;
    }

    // Superadmin and Admin have full access - simplified
    if (user.role === 'superadmin' || user.role === 'admin') {
      // Set default permissions immediately
      const adminPermissions: Record<string, SectionPermission> = {};
      const defaultSections = [
        'general-ledger', 'wordpress', 'google-accounts', 'icloud', 
        'mobile-phones', 'notes', 'domains', 'emails', 'chatgpt',
        'fingerprint-data', 'microsoft-accounts', 'social-media', 'users-database',
        'subscriptions'
      ];
      
      
      defaultSections.forEach(sectionKey => {
        adminPermissions[sectionKey] = {
          section_name: sectionKey.replace(/-/g, ' '),
          can_view: true,
          can_edit: true,
          can_delete: true
        };
      });
      
      setPermissions(adminPermissions);
      return;
    }
    
    // Editor has most access except sensitive sections
    if (user.role === 'editor') {
      const editorPermissions: Record<string, SectionPermission> = {};
      const editorSections = [
        'general-ledger', 'wordpress', 'google-accounts', 'icloud', 
        'mobile-phones', 'notes', 'domains', 'emails', 'chatgpt',
        'fingerprint-data', 'microsoft-accounts', 'social-media', 'subscriptions'
      ];
      
      editorSections.forEach(sectionKey => {
        editorPermissions[sectionKey] = {
          section_name: sectionKey.replace(/-/g, ' '),
          can_view: true,
          can_edit: true,
          can_delete: false // Editors can't delete
        };
      });
      
      setPermissions(editorPermissions);
      return;
    }

    // For other roles, load their specific permissions from database
    setLoading(true);
    supabaseHelpers.getUserPermissions(user.id).then((userPermissions) => {
      const permissionsMap: Record<string, SectionPermission> = {};
      userPermissions.forEach(permission => {
        const sectionKey = permission.sections?.name.toLowerCase().replace(/\s+/g, '-') || '';
        if (sectionKey) {
          permissionsMap[sectionKey] = {
            section_name: permission.sections?.name || '',
            can_view: permission.can_view,
            can_edit: permission.can_edit,
            can_delete: permission.can_delete
          };
        }
      });
      setPermissions(permissionsMap);
      setLoading(false);
    }).catch((error) => {
      console.error('Error loading user permissions:', error);
      setLoading(false);
    });
  }, [user]);

  const canView = (sectionName: string): boolean => {
    if (!user) return false;
    
    
    // Superadmin and admin can see everything else
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_view || false;
  };

  const canEdit = (sectionName: string): boolean => {
    if (!user) return false;
    
    
    // Superadmin and admin can edit everything else
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    // Editor can edit most things
    if (user.role === 'editor') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_edit || false;
  };

  const canDelete = (sectionName: string): boolean => {
    if (!user) return false;
    
    
    // Superadmin and admin can delete everything else
    if (user.role === 'superadmin' || user.role === 'admin') return true;
    
    const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
    return permissions[sectionKey]?.can_delete || false;
  };

  const canManageUsers = (): boolean => {
    return user?.role === 'superadmin' || user?.role === 'admin' || false;
  };

  return {
    permissions,
    loading,
    canView,
    canEdit,
    canDelete,
    canManageUsers
  };
}