# 🔧 Manual Database Setup Required

The automated setup couldn't create the database tables because the `exec_sql` function isn't available in the Supabase JavaScript client. You need to run the SQL manually in your Supabase dashboard.

## 🚀 Quick Fix (5 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to **https://lomkgiopxwryaqdyciva.supabase.co**
2. Sign in to your Supabase account
3. Click on **"SQL Editor"** in the left sidebar

### Step 2: Copy and Paste This SQL

Copy this entire SQL script and paste it into the SQL Editor:

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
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
CREATE TABLE IF NOT EXISTS public.sections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  description TEXT,
  fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create account records table
CREATE TABLE IF NOT EXISTS public.account_records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create files table
CREATE TABLE IF NOT EXISTS public.files (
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
CREATE TABLE IF NOT EXISTS public.user_activity (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  section TEXT,
  details TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_account_records_section_id ON public.account_records(section_id);
CREATE INDEX IF NOT EXISTS idx_account_records_created_by ON public.account_records(created_by);
CREATE INDEX IF NOT EXISTS idx_files_uploaded_by ON public.files(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_files_section_id ON public.files(section_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON public.user_activity(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for sections table
DROP POLICY IF EXISTS "Everyone can view active sections" ON public.sections;
CREATE POLICY "Everyone can view active sections" ON public.sections
  FOR SELECT USING (is_active = true);

-- RLS Policies for account_records table
DROP POLICY IF EXISTS "Users can manage their own records" ON public.account_records;
CREATE POLICY "Users can manage their own records" ON public.account_records
  FOR ALL USING (created_by = auth.uid());

-- RLS Policies for files table
DROP POLICY IF EXISTS "Users can manage their own files" ON public.files;
CREATE POLICY "Users can manage their own files" ON public.files
  FOR ALL USING (uploaded_by = auth.uid());

-- RLS Policies for user_activity table
DROP POLICY IF EXISTS "Users can view their own activity" ON public.user_activity;
CREATE POLICY "Users can view their own activity" ON public.user_activity
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "System can insert activity logs" ON public.user_activity;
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
('WordPress', '🌐', 'WordPress site credentials', '[
  {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
  {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "admin_email", "type": "email", "required": false, "placeholder": "Admin email"}
]'::jsonb),
('Google Accounts', '📧', 'Google account information', '[
  {"name": "email", "type": "email", "required": true, "placeholder": "Google email"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"},
  {"name": "phone", "type": "text", "required": false, "placeholder": "Phone number"}
]'::jsonb),
('iCloud', '☁️', 'iCloud account information', '[
  {"name": "apple_id", "type": "email", "required": true, "placeholder": "Apple ID"},
  {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
  {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"}
]'::jsonb),
('Mobile Phones', '📱', 'Mobile phone information and details', '[
  {"name": "imei", "type": "text", "required": false, "placeholder": "IMEI number"},
  {"name": "brand", "type": "text", "required": false, "placeholder": "Phone brand"},
  {"name": "model", "type": "text", "required": false, "placeholder": "Model name"},
  {"name": "phone_number", "type": "text", "required": false, "placeholder": "Phone number"}
]'::jsonb),
('Notes', '📝', 'General notes and information', '[
  {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
  {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"},
  {"name": "category", "type": "text", "required": false, "placeholder": "Category"}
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
    CASE 
      WHEN (SELECT COUNT(*) FROM public.users) = 0 THEN 'admin'
      ELSE 'viewer'
    END,
    true
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Step 3: Run the SQL
1. Click the **"Run"** button (or press Ctrl+Enter)
2. Wait for it to complete (should take a few seconds)
3. You should see "Success. No rows returned" or similar

### Step 4: Create Storage Bucket
1. Go to **"Storage"** in the left sidebar
2. Click **"Create a new bucket"**
3. Name it: **files**
4. Set it to **Private**
5. Click **"Create bucket"**

### Step 5: Test Your Application
1. Go back to your browser: **http://localhost:5173**
2. You should now see the login form
3. Click **"Sign Up"** to create your admin account
4. Start using your Data Management System!

## 🎉 That's It!

Your database is now properly set up and your application should work perfectly!

The debug panel in the top-right corner of your app will show:
- ✅ Database connection: Connected
- ✅ Sections count: 6
- ✅ Auth status: Ready for login

## 📞 If You Still Have Issues

1. Check the browser console (F12) for any errors
2. Make sure the SQL ran without errors in Supabase
3. Verify the storage bucket was created
4. Restart your dev server: `pnpm dev`
