import axios from 'axios';

// Strapi configuration
const STRAPI_URL = import.meta.env.VITE_STRAPI_URL || 'http://localhost:1337';
const STRAPI_API_TOKEN = import.meta.env.VITE_STRAPI_API_TOKEN;

// Create axios instance
const strapiClient = axios.create({
  baseURL: `${STRAPI_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
if (STRAPI_API_TOKEN) {
  strapiClient.defaults.headers.common['Authorization'] = `Bearer ${STRAPI_API_TOKEN}`;
}

// Auth helper
export const strapiAuth = {
  async login(identifier: string, password: string) {
    try {
      const response = await axios.post(`${STRAPI_URL}/api/auth/local`, {
        identifier,
        password,
      });
      
      const { jwt, user } = response.data;
      
      // Store token in localStorage
      localStorage.setItem('strapi_token', jwt);
      localStorage.setItem('strapi_user', JSON.stringify(user));
      
      // Update axios headers
      strapiClient.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
      
      return { jwt, user };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async register(username: string, email: string, password: string) {
    try {
      const response = await axios.post(`${STRAPI_URL}/api/auth/local/register`, {
        username,
        email,
        password,
      });
      
      const { jwt, user } = response.data;
      
      // Store token in localStorage
      localStorage.setItem('strapi_token', jwt);
      localStorage.setItem('strapi_user', JSON.stringify(user));
      
      // Update axios headers
      strapiClient.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
      
      return { jwt, user };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  logout() {
    localStorage.removeItem('strapi_token');
    localStorage.removeItem('strapi_user');
    delete strapiClient.defaults.headers.common['Authorization'];
  },

  getCurrentUser() {
    const user = localStorage.getItem('strapi_user');
    return user ? JSON.parse(user) : null;
  },

  getToken() {
    return localStorage.getItem('strapi_token');
  },

  isAuthenticated() {
    return !!this.getToken();
  }
};

// Initialize auth on app start
const token = strapiAuth.getToken();
if (token) {
  strapiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

// API helper functions
export const strapiAPI = {
  // Sections
  async getSections() {
    const response = await strapiClient.get('/sections?populate=*');
    return response.data;
  },

  async getSection(id: string) {
    const response = await strapiClient.get(`/sections/${id}?populate=*`);
    return response.data;
  },

  async createSection(data: any) {
    const response = await strapiClient.post('/sections', { data });
    return response.data;
  },

  async updateSection(id: string, data: any) {
    const response = await strapiClient.put(`/sections/${id}`, { data });
    return response.data;
  },

  async deleteSection(id: string) {
    const response = await strapiClient.delete(`/sections/${id}`);
    return response.data;
  },

  // Account Records
  async getAccountRecords(sectionId?: string) {
    const url = sectionId ? `/account-records?filters[section][id][$eq]=${sectionId}&populate=*` : '/account-records?populate=*';
    const response = await strapiClient.get(url);
    return response.data;
  },

  async getAccountRecord(id: string) {
    const response = await strapiClient.get(`/account-records/${id}?populate=*`);
    return response.data;
  },

  async createAccountRecord(data: any) {
    const response = await strapiClient.post('/account-records', { data });
    return response.data;
  },

  async updateAccountRecord(id: string, data: any) {
    const response = await strapiClient.put(`/account-records/${id}`, { data });
    return response.data;
  },

  async deleteAccountRecord(id: string) {
    const response = await strapiClient.delete(`/account-records/${id}`);
    return response.data;
  },

  async searchRecords(query: string, sectionId?: string) {
    const params = new URLSearchParams({
      'filters[$or][0][title][$containsi]': query,
      'filters[$or][1][data][$containsi]': query,
      'populate': '*'
    });
    
    if (sectionId) {
      params.append('filters[section][id][$eq]', sectionId);
    }

    const response = await strapiClient.get(`/account-records?${params}`);
    return response.data;
  },

  // File Uploads
  async uploadFile(file: File, folder?: string) {
    const formData = new FormData();
    formData.append('files', file);
    if (folder) {
      formData.append('path', folder);
    }

    const response = await axios.post(`${STRAPI_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${strapiAuth.getToken()}`
      }
    });

    return response.data;
  },

  async deleteFile(id: string) {
    const response = await strapiClient.delete(`/file-uploads/${id}`);
    return response.data;
  },

  // User Activity
  async logActivity(action: string, section: string, details: string, metadata?: any) {
    const user = strapiAuth.getCurrentUser();
    if (!user) return;

    const response = await strapiClient.post('/user-activities', {
      data: {
        action,
        section,
        details,
        metadata,
        user: user.id
      }
    });
    return response.data;
  },

  async getUserActivity(userId?: string) {
    const url = userId ? `/user-activities?filters[user][id][$eq]=${userId}&populate=*` : '/user-activities?populate=*';
    const response = await strapiClient.get(url);
    return response.data;
  },

  // Section Permissions
  async getSectionPermissions(userId: string) {
    const response = await strapiClient.get(`/section-permissions?filters[user][id][$eq]=${userId}&populate=*`);
    return response.data;
  },

  async createSectionPermission(data: any) {
    const response = await strapiClient.post('/section-permissions', { data });
    return response.data;
  },

  async updateSectionPermission(id: string, data: any) {
    const response = await strapiClient.put(`/section-permissions/${id}`, { data });
    return response.data;
  },

  async deleteSectionPermission(id: string) {
    const response = await strapiClient.delete(`/section-permissions/${id}`);
    return response.data;
  }
};

export default strapiClient;
