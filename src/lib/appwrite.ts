import { Client, Account, Databases, Storage, Query, ID } from 'appwrite';

// Appwrite configuration
const client = new Client();
client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID || 'your-project-id');

// Initialize services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Database and collection IDs
export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID || 'data-management';
export const COLLECTIONS = {
  USERS: 'users',
  SECTIONS: 'sections',
  ACCOUNT_RECORDS: 'account_records',
  FILES: 'files',
  USER_ACTIVITY: 'user_activity',
  SECTION_PERMISSIONS: 'section_permissions'
} as const;

// Storage bucket ID
export const BUCKET_ID = import.meta.env.VITE_APPWRITE_BUCKET_ID || 'files';

// Helper functions
export const appwriteHelpers = {
  // Get all sections
  async getSections() {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.SECTIONS,
        [Query.orderAsc('name')]
      );
      return response.documents;
    } catch (error) {
      console.error('Error fetching sections:', error);
      throw error;
    }
  },

  // Get records for a specific section
  async getSectionRecords(sectionId: string) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.ACCOUNT_RECORDS,
        [
          Query.equal('section_id', sectionId),
          Query.orderDesc('created_at')
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Error fetching section records:', error);
      throw error;
    }
  },

  // Create a new record
  async createRecord(sectionId: string, recordData: Record<string, any>) {
    try {
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.ACCOUNT_RECORDS,
        ID.unique(),
        {
          section_id: sectionId,
          data: JSON.stringify(recordData),
          created_by: (await account.get()).$id
        }
      );
      return response;
    } catch (error) {
      console.error('Error creating record:', error);
      throw error;
    }
  },

  // Update a record
  async updateRecord(recordId: string, recordData: Record<string, any>) {
    try {
      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.ACCOUNT_RECORDS,
        recordId,
        {
          data: JSON.stringify(recordData)
        }
      );
      return response;
    } catch (error) {
      console.error('Error updating record:', error);
      throw error;
    }
  },

  // Delete a record
  async deleteRecord(recordId: string) {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.ACCOUNT_RECORDS,
        recordId
      );
    } catch (error) {
      console.error('Error deleting record:', error);
      throw error;
    }
  },

  // Upload file
  async uploadFile(file: File, path: string) {
    try {
      const response = await storage.createFile(
        BUCKET_ID,
        ID.unique(),
        file,
        undefined,
        path
      );
      return response;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  // Get file URL
  getFileUrl(fileId: string) {
    return storage.getFileView(BUCKET_ID, fileId);
  },

  // Delete file
  async deleteFile(fileId: string) {
    try {
      await storage.deleteFile(BUCKET_ID, fileId);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  },

  // Search records
  async searchRecords(searchTerm: string, sectionId?: string) {
    try {
      const queries = [
        Query.search('data', searchTerm),
        Query.limit(50)
      ];
      
      if (sectionId) {
        queries.push(Query.equal('section_id', sectionId));
      }

      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.ACCOUNT_RECORDS,
        queries
      );
      return response.documents;
    } catch (error) {
      console.error('Error searching records:', error);
      throw error;
    }
  },

  // Search files
  async searchFiles(searchTerm: string) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.FILES,
        [
          Query.search('name', searchTerm),
          Query.limit(50)
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Error searching files:', error);
      throw error;
    }
  },

  // Get user profile
  async getUserProfile(userId: string) {
    try {
      const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.USERS,
        userId
      );
      return response;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  async updateUserProfile(userId: string, updates: Record<string, any>) {
    try {
      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.USERS,
        userId,
        updates
      );
      return response;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  // Get user permissions
  async getUserPermissions(userId: string) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.SECTION_PERMISSIONS,
        [Query.equal('user_id', userId)]
      );
      return response.documents;
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      throw error;
    }
  },

  // Log user activity
  async logActivity(userId: string, action: string, section: string, details: string) {
    try {
      await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.USER_ACTIVITY,
        ID.unique(),
        {
          user_id: userId,
          action,
          section,
          details,
          created_at: new Date().toISOString()
        }
      );
    } catch (error) {
      console.error('Error logging activity:', error);
      // Don't throw error for logging failures
    }
  }
};

export default client;
