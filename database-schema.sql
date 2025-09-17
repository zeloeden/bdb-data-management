-- Database schema for Data Management System
-- Run this in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer', 'custom')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- Create sections table
CREATE TABLE public.sections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  description TEXT,
  fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create section permissions table
CREATE TABLE public.section_permissions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  can_view BOOLEAN DEFAULT false,
  can_edit BOOLEAN DEFAULT false,
  can_delete BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, section_id)
);

-- Create account records table
CREATE TABLE public.account_records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create files table
CREATE TABLE public.files (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  size BIGINT NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  path TEXT NOT NULL,
  folder_path TEXT,
  section_id UUID REFERENCES public.sections(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user activity log table
CREATE TABLE public.user_activity (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  section TEXT,
  details TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_account_records_section_id ON public.account_records(section_id);
CREATE INDEX idx_account_records_created_by ON public.account_records(created_by);
CREATE INDEX idx_files_uploaded_by ON public.files(uploaded_by);
CREATE INDEX idx_files_section_id ON public.files(section_id);
CREATE INDEX idx_user_activity_user_id ON public.user_activity(user_id);
CREATE INDEX idx_section_permissions_user_id ON public.section_permissions(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for sections table
CREATE POLICY "Everyone can view active sections" ON public.sections
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage sections" ON public.sections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for section_permissions table
CREATE POLICY "Users can view their own permissions" ON public.section_permissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all permissions" ON public.section_permissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for account_records table
CREATE POLICY "Users can view records they have permission for" ON public.account_records
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.section_permissions sp
      JOIN public.sections s ON sp.section_id = s.id
      WHERE sp.user_id = auth.uid() 
      AND sp.section_id = account_records.section_id
      AND sp.can_view = true
    )
  );

CREATE POLICY "Users can insert records they have edit permission for" ON public.account_records
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.section_permissions sp
      WHERE sp.user_id = auth.uid() 
      AND sp.section_id = account_records.section_id
      AND sp.can_edit = true
    )
  );

CREATE POLICY "Users can update records they have edit permission for" ON public.account_records
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.section_permissions sp
      WHERE sp.user_id = auth.uid() 
      AND sp.section_id = account_records.section_id
      AND sp.can_edit = true
    )
  );

CREATE POLICY "Users can delete records they have delete permission for" ON public.account_records
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.section_permissions sp
      WHERE sp.user_id = auth.uid() 
      AND sp.section_id = account_records.section_id
      AND sp.can_delete = true
    )
  );

-- RLS Policies for files table
CREATE POLICY "Users can view files they uploaded" ON public.files
  FOR SELECT USING (auth.uid() = uploaded_by);

CREATE POLICY "Users can upload files" ON public.files
  FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Users can delete their own files" ON public.files
  FOR DELETE USING (auth.uid() = uploaded_by);

-- RLS Policies for user_activity table
CREATE POLICY "Users can view their own activity" ON public.user_activity
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert activity logs" ON public.user_activity
  FOR INSERT WITH CHECK (true);

-- Insert default sections
INSERT INTO public.sections (name, icon, description, fields) VALUES
('General Ledger', '📊', 'Track items and their details', '[
  {"name": "item_name", "type": "text", "required": true, "placeholder": "Item name"},
  {"name": "description", "type": "text", "required": false, "placeholder": "Description"},
  {"name": "category", "type": "text", "required": false, "placeholder": "Category"},
  {"name": "quantity", "type": "number", "required": false, "placeholder": "Quantity"},
  {"name": "value", "type": "number", "required": false, "placeholder": "Value"},
  {"name": "location", "type": "text", "required": false, "placeholder": "Location"}
]'::jsonb),
('Fingerprint Data', '👆', 'Biometric authentication data', '[
  {"name": "device_name", "type": "text", "required": true, "placeholder": "Device name"},
  {"name": "fingerprint_id", "type": "text", "required": true, "placeholder": "Fingerprint ID"},
  {"name": "status", "type": "text", "required": false, "placeholder": "Status"}
]'::jsonb),
('WordPress', '🌐', 'WordPress site credentials', '[
  {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
  {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "admin_email", "type": "email", "required": false, "placeholder": "Admin email"}
]'::jsonb),
('iCloud', '☁️', 'iCloud account information', '[
  {"name": "apple_id", "type": "email", "required": true, "placeholder": "Apple ID"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"}
]'::jsonb),
('ChatGPT', '🤖', 'ChatGPT account details', '[
  {"name": "email", "type": "email", "required": true, "placeholder": "Email"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "subscription_type", "type": "text", "required": false, "placeholder": "Subscription type"}
]'::jsonb),
('Domains', '🌍', 'Domain registrations and details', '[
  {"name": "domain_name", "type": "text", "required": true, "placeholder": "Domain name"},
  {"name": "registrar", "type": "text", "required": false, "placeholder": "Registrar"},
  {"name": "expiry_date", "type": "text", "required": false, "placeholder": "Expiry date"},
  {"name": "username", "type": "text", "required": false, "placeholder": "Username"},
  {"name": "password", "type": "password", "required": false, "placeholder": "Password"}
]'::jsonb),
('Google Accounts', '📧', 'Google account information', '[
  {"name": "email", "type": "email", "required": true, "placeholder": "Google email"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"},
  {"name": "phone", "type": "text", "required": false, "placeholder": "Phone number"}
]'::jsonb),
('Emails', '✉️', 'General email account credentials', '[
  {"name": "email", "type": "email", "required": true, "placeholder": "Email address"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "provider", "type": "text", "required": false, "placeholder": "Email provider"},
  {"name": "smtp_server", "type": "text", "required": false, "placeholder": "SMTP server"},
  {"name": "port", "type": "number", "required": false, "placeholder": "Port number"}
]'::jsonb),
('Microsoft Accounts', '🏢', 'Microsoft account credentials', '[
  {"name": "email", "type": "email", "required": true, "placeholder": "Microsoft email"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "subscription", "type": "text", "required": false, "placeholder": "Subscription type"}
]'::jsonb),
('Notes', '📝', 'General notes and information', '[
  {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
  {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"},
  {"name": "category", "type": "text", "required": false, "placeholder": "Category"},
  {"name": "tags", "type": "text", "required": false, "placeholder": "Tags (comma separated)"}
]'::jsonb),
('Mobile Phones', '📱', 'Mobile phone information and details', '[
  {"name": "imei", "type": "text", "required": false, "placeholder": "IMEI number"},
  {"name": "brand", "type": "text", "required": false, "placeholder": "Phone brand (Apple, Samsung, etc.)"},
  {"name": "model", "type": "text", "required": false, "placeholder": "Model name"},
  {"name": "operating_system", "type": "text", "required": false, "placeholder": "iOS, Android, etc."},
  {"name": "storage_capacity", "type": "text", "required": false, "placeholder": "64GB, 128GB, 256GB, etc."},
  {"name": "color", "type": "text", "required": false, "placeholder": "Phone color"},
  {"name": "purchase_date", "type": "date", "required": false, "placeholder": "Purchase date"},
  {"name": "purchase_price", "type": "number", "required": false, "placeholder": "Purchase price"},
  {"name": "carrier", "type": "text", "required": false, "placeholder": "Network provider/carrier"},
  {"name": "phone_number", "type": "text", "required": false, "placeholder": "Associated phone number"},
  {"name": "serial_number", "type": "text", "required": false, "placeholder": "Serial number"},
  {"name": "notes", "type": "textarea", "required": false, "placeholder": "Additional notes or information"}
]'::jsonb);

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role, is_active)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'viewer',
    true
  );
  
  -- Give admin permissions to the first user
  IF (SELECT COUNT(*) FROM public.users) = 1 THEN
    UPDATE public.users SET role = 'admin' WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON public.sections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_section_permissions_updated_at BEFORE UPDATE ON public.section_permissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_account_records_updated_at BEFORE UPDATE ON public.account_records
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
