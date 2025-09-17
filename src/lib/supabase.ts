import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Database helper functions - comprehensive set matching Appwrite functionality
export const supabaseHelpers = {
  // Get all sections
  async getSections() {
    try {
      const { data, error } = await supabase
        .from('sections')
        .select('*')
        .eq('is_active', true)
        .order('name');
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching sections:', error);
      throw error;
    }
  },

  // Get records for a specific section
  async getSectionRecords(sectionId: string) {
    try {
      const { data, error } = await supabase
        .from('account_records')
        .select('*')
        .eq('section_id', sectionId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching section records:', error);
      throw error;
    }
  },

  // Create a new record
  async createRecord(sectionId: string, recordData: Record<string, any>) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');
      
      const { data, error } = await supabase
        .from('account_records')
        .insert({
          section_id: sectionId,
          data: recordData,
          created_by: user.id
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating record:', error);
      throw error;
    }
  },

  // Update a record
  async updateRecord(recordId: string, recordData: Record<string, any>) {
    try {
      const { data, error } = await supabase
        .from('account_records')
        .update({ 
          data: recordData,
          updated_at: new Date().toISOString()
        })
        .eq('id', recordId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating record:', error);
      throw error;
    }
  },

  // Delete a record
  async deleteRecord(recordId: string) {
    try {
      const { error } = await supabase
        .from('account_records')
        .delete()
        .eq('id', recordId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting record:', error);
      throw error;
    }
  },

  // Upload file
  async uploadFile(file: File, path: string) {
    try {
      const { data, error } = await supabase.storage
        .from('files')
        .upload(path, file, {
          upsert: false
        });
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  // Get file URL
  getFileUrl(path: string) {
    try {
      const { data } = supabase.storage
        .from('files')
        .getPublicUrl(path);
      
      return data.publicUrl;
    } catch (error) {
      console.error('Error getting file URL:', error);
      return '';
    }
  },

  // Delete file
  async deleteFile(path: string) {
    try {
      const { error } = await supabase.storage
        .from('files')
        .remove([path]);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  },

  // Search records
  async searchRecords(searchTerm: string, sectionId?: string) {
    try {
      let query = supabase
        .from('account_records')
        .select('*, sections(name, icon)')
        .textSearch('data', searchTerm)
        .limit(50);
      
      if (sectionId) {
        query = query.eq('section_id', sectionId);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching records:', error);
      throw error;
    }
  },

  // Search files
  async searchFiles(searchTerm: string) {
    try {
      const { data, error } = await supabase
        .from('files')
        .select('*')
        .ilike('name', `%${searchTerm}%`)
        .limit(50);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error searching files:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  async updateUserProfile(userId: string, updates: Record<string, any>) {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  // Get user permissions
  async getUserPermissions(userId: string) {
    try {
      const { data, error } = await supabase
        .from('section_permissions')
        .select('*, sections(name)')
        .eq('user_id', userId);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      throw error;
    }
  },

  // Log user activity
  async logActivity(userId: string, action: string, section: string, details: string) {
    try {
      const { error } = await supabase
        .from('user_activity')
        .insert({
          user_id: userId,
          action,
          section,
          details
        });
      
      if (error) throw error;
    } catch (error) {
      console.error('Error logging activity:', error);
      // Don't throw error for logging failures
    }
  },

  // Get all users (admin only)
  async getAllUsers() {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw error;
    }
  },

  // Create file record in database
  async createFileRecord(fileData: {
    name: string;
    size: number;
    type: string;
    url: string;
    path: string;
    folder_path?: string;
    section_id?: string;
  }) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('files')
        .insert({
          ...fileData,
          uploaded_by: user.id
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating file record:', error);
      throw error;
    }
  },

  // Get all files for current user
  async getUserFiles(userId?: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = userId || user?.id;
      
      if (!targetUserId) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('files')
        .select('*')
        .eq('uploaded_by', targetUserId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user files:', error);
      throw error;
    }
  },

  // Delete file record from database
  async deleteFileRecord(fileId: string) {
    try {
      const { error } = await supabase
        .from('files')
        .delete()
        .eq('id', fileId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting file record:', error);
      throw error;
    }
  },

  // Create a new section
  async createSection(sectionData: {
    name: string;
    icon: string;
    description: string;
    fields: any[];
  }) {
    try {
      const { data, error } = await supabase
        .from('sections')
        .insert({
          name: sectionData.name,
          icon: sectionData.icon,
          description: sectionData.description,
          fields: sectionData.fields,
          is_active: true
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating section:', error);
      throw error;
    }
  },

  // Delete a section
  async deleteSection(sectionId: string) {
    try {
      // First delete all records in this section
      await supabase
        .from('account_records')
        .delete()
        .eq('section_id', sectionId);

      // Then delete the section
      const { error } = await supabase
        .from('sections')
        .delete()
        .eq('id', sectionId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting section:', error);
      throw error;
    }
  },

  // File Sharing Functions
  async createFileShare(fileId: string, options: {
    expires_at?: string;
    max_downloads?: number;
    password?: string;
  }) {
    try {
      const { data, error } = await supabase
        .rpc('create_file_share', {
          p_file_id: fileId,
          p_expires_at: options.expires_at || null,
          p_max_downloads: options.max_downloads || null,
          p_password: options.password || null
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating file share:', error);
      throw error;
    }
  },

  async getFileShares(fileId: string) {
    try {
      const { data, error } = await supabase
        .from('file_shares')
        .select('*')
        .eq('file_id', fileId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting file shares:', error);
      throw error;
    }
  },

  async deactivateFileShare(shareId: string) {
    try {
      const { error } = await supabase
        .from('file_shares')
        .update({ is_active: false })
        .eq('id', shareId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deactivating file share:', error);
      throw error;
    }
  },

  async getShareByToken(token: string) {
    try {
      const { data, error } = await supabase
        .rpc('get_share_by_token', { p_token: token });

      if (error) throw error;
      return data && data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('Error getting share by token:', error);
      throw error;
    }
  },

  async recordShareAccess(shareId: string, ipAddress?: string, userAgent?: string) {
    try {
      const { error } = await supabase
        .rpc('record_share_access', {
          p_share_id: shareId,
          p_ip_address: ipAddress || null,
          p_user_agent: userAgent || null
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error recording share access:', error);
      throw error;
    }
  }
};

export default supabase;