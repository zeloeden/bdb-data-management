export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'editor' | 'viewer' | 'custom';
  permissions: SectionPermission[];
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface SectionPermission {
  section_name: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface UserActivity {
  id: string;
  user_id: string;
  action: string;
  section: string;
  details: string;
  ip_address?: string;
  created_at: string;
}

export interface DataSection {
  id: string;
  name: string;
  icon: string;
  description: string;
  fields: SectionField[];
  created_at: string;
  updated_at: string;
}

export interface SectionField {
  name: string;
  type: 'text' | 'email' | 'password' | 'url' | 'number' | 'textarea' | 'date';
  required: boolean;
  placeholder?: string;
}

export interface AccountRecord {
  id: string;
  section_id: string;
  data: Record<string, string | number>;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface FileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  path: string;
  folder_path?: string;
  section_id?: string;
  uploaded_by: string;
  created_at: string;
}

export interface GeneralLedgerEntry {
  id: string;
  item_name: string;
  description: string;
  category: string;
  quantity: number;
  value: number;
  location: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// Role definitions
export const USER_ROLES = {
  admin: {
    name: 'Administrator',
    description: 'Full access to all sections and user management',
    color: 'bg-red-100 text-red-800'
  },
  editor: {
    name: 'Editor',
    description: 'Can add/edit data in assigned sections',
    color: 'bg-blue-100 text-blue-800'
  },
  viewer: {
    name: 'Viewer',
    description: 'Read-only access to assigned sections',
    color: 'bg-green-100 text-green-800'
  },
  custom: {
    name: 'Custom',
    description: 'Granular permissions per section',
    color: 'bg-purple-100 text-purple-800'
  }
} as const;

// Predefined sections based on the Excel workbook
export const DEFAULT_SECTIONS: Omit<DataSection, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    name: 'General Ledger',
    icon: '📊',
    description: 'Track items and their details',
    fields: [
      { name: 'item_name', type: 'text', required: true, placeholder: 'Item name' },
      { name: 'description', type: 'text', required: false, placeholder: 'Description' },
      { name: 'category', type: 'text', required: false, placeholder: 'Category' },
      { name: 'quantity', type: 'number', required: false, placeholder: 'Quantity' },
      { name: 'value', type: 'number', required: false, placeholder: 'Value' },
      { name: 'location', type: 'text', required: false, placeholder: 'Location' }
    ]
  },
  {
    name: 'Fingerprint Data',
    icon: '👆',
    description: 'Biometric authentication data',
    fields: [
      { name: 'device_name', type: 'text', required: true, placeholder: 'Device name' },
      { name: 'fingerprint_id', type: 'text', required: true, placeholder: 'Fingerprint ID' },
      { name: 'status', type: 'text', required: false, placeholder: 'Status' }
    ]
  },
  {
    name: 'WordPress',
    icon: '🌐',
    description: 'WordPress site credentials',
    fields: [
      { name: 'site_url', type: 'url', required: true, placeholder: 'Site URL' },
      { name: 'username', type: 'text', required: true, placeholder: 'Username' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'admin_email', type: 'email', required: false, placeholder: 'Admin email' }
    ]
  },
  {
    name: 'iCloud',
    icon: '☁️',
    description: 'iCloud account information',
    fields: [
      { name: 'apple_id', type: 'email', required: true, placeholder: 'Apple ID' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'recovery_email', type: 'email', required: false, placeholder: 'Recovery email' }
    ]
  },
  {
    name: 'ChatGPT',
    icon: '🤖',
    description: 'ChatGPT account details',
    fields: [
      { name: 'email', type: 'email', required: true, placeholder: 'Email' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'subscription_type', type: 'text', required: false, placeholder: 'Subscription type' }
    ]
  },
  {
    name: 'Domains',
    icon: '🌍',
    description: 'Domain registrations and details',
    fields: [
      { name: 'domain_name', type: 'text', required: true, placeholder: 'Domain name' },
      { name: 'registrar', type: 'text', required: false, placeholder: 'Registrar' },
      { name: 'expiry_date', type: 'text', required: false, placeholder: 'Expiry date' },
      { name: 'username', type: 'text', required: false, placeholder: 'Username' },
      { name: 'password', type: 'password', required: false, placeholder: 'Password' }
    ]
  },
  {
    name: 'Google Accounts',
    icon: '📧',
    description: 'Google account information',
    fields: [
      { name: 'email', type: 'email', required: true, placeholder: 'Google email' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'recovery_email', type: 'email', required: false, placeholder: 'Recovery email' },
      { name: 'phone', type: 'text', required: false, placeholder: 'Phone number' }
    ]
  },
  {
    name: 'Emails',
    icon: '✉️',
    description: 'General email account credentials',
    fields: [
      { name: 'email', type: 'email', required: true, placeholder: 'Email address' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'provider', type: 'text', required: false, placeholder: 'Email provider' },
      { name: 'smtp_server', type: 'text', required: false, placeholder: 'SMTP server' },
      { name: 'port', type: 'number', required: false, placeholder: 'Port number' }
    ]
  },
  {
    name: 'Microsoft Accounts',
    icon: '🏢',
    description: 'Microsoft account credentials',
    fields: [
      { name: 'email', type: 'email', required: true, placeholder: 'Microsoft email' },
      { name: 'password', type: 'password', required: true, placeholder: 'Password' },
      { name: 'subscription', type: 'text', required: false, placeholder: 'Subscription type' }
    ]
  },
  {
    name: 'Notes',
    icon: '📝',
    description: 'General notes and information',
    fields: [
      { name: 'title', type: 'text', required: true, placeholder: 'Note title' },
      { name: 'content', type: 'textarea', required: true, placeholder: 'Note content' },
      { name: 'category', type: 'text', required: false, placeholder: 'Category' },
      { name: 'tags', type: 'text', required: false, placeholder: 'Tags (comma separated)' }
    ]
  },
  {
    name: 'Mobile Phones',
    icon: '📱',
    description: 'Mobile phone information and details',
    fields: [
      { name: 'imei', type: 'text', required: false, placeholder: 'IMEI number' },
      { name: 'brand', type: 'text', required: false, placeholder: 'Phone brand (Apple, Samsung, etc.)' },
      { name: 'model', type: 'text', required: false, placeholder: 'Model name' },
      { name: 'operating_system', type: 'text', required: false, placeholder: 'iOS, Android, etc.' },
      { name: 'storage_capacity', type: 'text', required: false, placeholder: '64GB, 128GB, 256GB, etc.' },
      { name: 'color', type: 'text', required: false, placeholder: 'Phone color' },
      { name: 'purchase_date', type: 'date', required: false, placeholder: 'Purchase date' },
      { name: 'purchase_price', type: 'number', required: false, placeholder: 'Purchase price' },
      { name: 'carrier', type: 'text', required: false, placeholder: 'Network provider/carrier' },
      { name: 'phone_number', type: 'text', required: false, placeholder: 'Associated phone number' },
      { name: 'serial_number', type: 'text', required: false, placeholder: 'Serial number' },
      { name: 'notes', type: 'textarea', required: false, placeholder: 'Additional notes or information' }
    ]
  }
];