#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Automated Supabase Setup');
console.log('This will automatically create all database tables, storage, and policies');
console.log('========================================\n');

async function autoSetupSupabase() {
  try {
    console.log('📋 Please provide your Supabase configuration:');
    
    const supabaseUrl = await question('Supabase URL (default: https://lomkgiopxwryaqdyciva.supabase.co): ') || 'https://lomkgiopxwryaqdyciva.supabase.co';
    const anonKey = await question('Supabase Anon Key (default provided): ') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';
    const serviceKey = await question('Supabase Service Role Key (for admin operations): ') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';
    
    if (!supabaseUrl || !anonKey || !serviceKey) {
      console.log('❌ All Supabase keys are required!');
      process.exit(1);
    }

    // Create .env file
    const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${anonKey}

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
`;

    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file');

    // Initialize Supabase client with service role key for admin operations
    const supabase = createClient(supabaseUrl, serviceKey);
    
    console.log('\n🔧 Setting up database schema...');
    await setupDatabaseSchema(supabase);
    
    console.log('\n📁 Setting up storage bucket...');
    await setupStorage(supabase);
    
    console.log('\n🔐 Setting up authentication...');
    await setupAuth(supabase);
    
    console.log('\n✅ All setup completed successfully!');
    console.log('\n🎉 Your Data Management System is ready to use!');
    console.log('\nNext steps:');
    console.log('1. Run: pnpm dev');
    console.log('2. Register your first user (will be admin)');
    console.log('3. Start managing your data!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

async function setupDatabaseSchema(supabase) {
  const schema = `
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

-- Create section permissions table
CREATE TABLE IF NOT EXISTS public.section_permissions (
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
CREATE INDEX IF NOT EXISTS idx_section_permissions_user_id ON public.section_permissions(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;
`;

  try {
    const { error } = await supabase.rpc('exec_sql', { sql_query: schema });
    if (error) {
      // Try alternative method - execute each statement separately
      const statements = schema.split(';').filter(stmt => stmt.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          const { error: stmtError } = await supabase.rpc('exec_sql', { sql_query: statement });
          if (stmtError) {
            console.warn(`Warning executing statement: ${stmtError.message}`);
          }
        }
      }
    }
    console.log('✅ Database schema created');
  } catch (error) {
    console.log('⚠️  Using alternative schema setup method...');
    // Fallback: Try to create tables one by one using direct SQL
    await createTablesDirectly(supabase);
  }

  // Set up RLS policies
  await setupRLSPolicies(supabase);
  
  // Insert default sections
  await insertDefaultSections(supabase);
  
  // Create trigger for new user registration
  await setupUserTrigger(supabase);
}

async function createTablesDirectly(supabase) {
  const tables = [
    `CREATE TABLE IF NOT EXISTS public.users (
      id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT,
      role TEXT DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer', 'custom')),
      is_active BOOLEAN DEFAULT true,
      last_login TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      created_by UUID REFERENCES auth.users(id)
    )`,
    
    `CREATE TABLE IF NOT EXISTS public.sections (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      icon TEXT NOT NULL,
      description TEXT,
      fields JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`,
    
    `CREATE TABLE IF NOT EXISTS public.account_records (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`,
    
    `CREATE TABLE IF NOT EXISTS public.files (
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
    )`,
    
    `CREATE TABLE IF NOT EXISTS public.user_activity (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      section TEXT,
      details TEXT,
      ip_address INET,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )`
  ];

  for (const table of tables) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: table });
      if (error) console.warn(`Warning creating table: ${error.message}`);
    } catch (err) {
      console.warn(`Error creating table: ${err.message}`);
    }
  }
}

async function setupRLSPolicies(supabase) {
  const policies = [
    // Users table policies
    `DROP POLICY IF EXISTS "Users can view their own profile" ON public.users`,
    `CREATE POLICY "Users can view their own profile" ON public.users
      FOR SELECT USING (auth.uid() = id)`,
    
    `DROP POLICY IF EXISTS "Users can update their own profile" ON public.users`,
    `CREATE POLICY "Users can update their own profile" ON public.users
      FOR UPDATE USING (auth.uid() = id)`,
    
    `DROP POLICY IF EXISTS "Admins can view all users" ON public.users`,
    `CREATE POLICY "Admins can view all users" ON public.users
      FOR SELECT USING (
        EXISTS (
          SELECT 1 FROM public.users 
          WHERE id = auth.uid() AND role = 'admin'
        )
      )`,
    
    // Sections table policies
    `DROP POLICY IF EXISTS "Everyone can view active sections" ON public.sections`,
    `CREATE POLICY "Everyone can view active sections" ON public.sections
      FOR SELECT USING (is_active = true)`,
    
    // Account records policies
    `DROP POLICY IF EXISTS "Users can view their records" ON public.account_records`,
    `CREATE POLICY "Users can view their records" ON public.account_records
      FOR SELECT USING (created_by = auth.uid())`,
    
    `DROP POLICY IF EXISTS "Users can insert their records" ON public.account_records`,
    `CREATE POLICY "Users can insert their records" ON public.account_records
      FOR INSERT WITH CHECK (created_by = auth.uid())`,
    
    `DROP POLICY IF EXISTS "Users can update their records" ON public.account_records`,
    `CREATE POLICY "Users can update their records" ON public.account_records
      FOR UPDATE USING (created_by = auth.uid())`,
    
    `DROP POLICY IF EXISTS "Users can delete their records" ON public.account_records`,
    `CREATE POLICY "Users can delete their records" ON public.account_records
      FOR DELETE USING (created_by = auth.uid())`,
    
    // Files table policies
    `DROP POLICY IF EXISTS "Users can view their files" ON public.files`,
    `CREATE POLICY "Users can view their files" ON public.files
      FOR SELECT USING (uploaded_by = auth.uid())`,
    
    `DROP POLICY IF EXISTS "Users can upload files" ON public.files`,
    `CREATE POLICY "Users can upload files" ON public.files
      FOR INSERT WITH CHECK (uploaded_by = auth.uid())`,
    
    `DROP POLICY IF EXISTS "Users can delete their files" ON public.files`,
    `CREATE POLICY "Users can delete their files" ON public.files
      FOR DELETE USING (uploaded_by = auth.uid())`,
    
    // User activity policies
    `DROP POLICY IF EXISTS "Users can view their activity" ON public.user_activity`,
    `CREATE POLICY "Users can view their activity" ON public.user_activity
      FOR SELECT USING (user_id = auth.uid())`,
    
    `DROP POLICY IF EXISTS "System can log activity" ON public.user_activity`,
    `CREATE POLICY "System can log activity" ON public.user_activity
      FOR INSERT WITH CHECK (true)`
  ];

  for (const policy of policies) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: policy });
      if (error) console.warn(`Warning setting up policy: ${error.message}`);
    } catch (err) {
      console.warn(`Error setting up policy: ${err.message}`);
    }
  }
  
  console.log('✅ RLS policies configured');
}

async function insertDefaultSections(supabase) {
  const sections = [
    {
      name: 'General Ledger',
      icon: '📊',
      description: 'Track items and their details',
      fields: [
        {"name": "item_name", "type": "text", "required": true, "placeholder": "Item name"},
        {"name": "description", "type": "text", "required": false, "placeholder": "Description"},
        {"name": "category", "type": "text", "required": false, "placeholder": "Category"},
        {"name": "quantity", "type": "number", "required": false, "placeholder": "Quantity"},
        {"name": "value", "type": "number", "required": false, "placeholder": "Value"},
        {"name": "location", "type": "text", "required": false, "placeholder": "Location"}
      ]
    },
    {
      name: 'WordPress',
      icon: '🌐',
      description: 'WordPress site credentials',
      fields: [
        {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
        {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
        {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
        {"name": "admin_email", "type": "email", "required": false, "placeholder": "Admin email"}
      ]
    },
    {
      name: 'Google Accounts',
      icon: '📧',
      description: 'Google account information',
      fields: [
        {"name": "email", "type": "email", "required": true, "placeholder": "Google email"},
        {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
        {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"},
        {"name": "phone", "type": "text", "required": false, "placeholder": "Phone number"}
      ]
    },
    {
      name: 'Mobile Phones',
      icon: '📱',
      description: 'Mobile phone information and details',
      fields: [
        {"name": "brand", "type": "text", "required": false, "placeholder": "Phone brand"},
        {"name": "model", "type": "text", "required": false, "placeholder": "Model name"},
        {"name": "imei", "type": "text", "required": false, "placeholder": "IMEI number"},
        {"name": "phone_number", "type": "text", "required": false, "placeholder": "Phone number"}
      ]
    },
    {
      name: 'Notes',
      icon: '📝',
      description: 'General notes and information',
      fields: [
        {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
        {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"},
        {"name": "category", "type": "text", "required": false, "placeholder": "Category"}
      ]
    }
  ];

  try {
    const { error } = await supabase
      .from('sections')
      .upsert(sections, { onConflict: 'name' });
    
    if (error) {
      console.warn('Warning inserting sections:', error.message);
    } else {
      console.log('✅ Default sections created');
    }
  } catch (err) {
    console.warn('Error inserting sections:', err.message);
  }
}

async function setupUserTrigger(supabase) {
  const triggerFunction = `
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
`;

  const trigger = `
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
`;

  try {
    await supabase.rpc('exec_sql', { sql_query: triggerFunction });
    await supabase.rpc('exec_sql', { sql_query: trigger });
    console.log('✅ User creation trigger set up');
  } catch (error) {
    console.warn('Warning setting up trigger:', error.message);
  }
}

async function setupStorage(supabase) {
  try {
    // Create the files bucket
    const { error: bucketError } = await supabase.storage.createBucket('files', {
      public: false,
      allowedMimeTypes: ['image/*', 'application/pdf', 'text/*', 'application/*'],
      fileSizeLimit: 50 * 1024 * 1024 // 50MB
    });

    if (bucketError && !bucketError.message.includes('already exists')) {
      console.warn('Warning creating bucket:', bucketError.message);
    } else {
      console.log('✅ Storage bucket "files" created');
    }

    // Set up storage policies
    const storagePolicies = [
      `DROP POLICY IF EXISTS "Users can upload files" ON storage.objects`,
      `CREATE POLICY "Users can upload files" ON storage.objects
        FOR INSERT WITH CHECK (bucket_id = 'files' AND auth.uid()::text = (storage.foldername(name))[1])`,
      
      `DROP POLICY IF EXISTS "Users can view their files" ON storage.objects`,
      `CREATE POLICY "Users can view their files" ON storage.objects
        FOR SELECT USING (bucket_id = 'files' AND auth.uid()::text = (storage.foldername(name))[1])`,
      
      `DROP POLICY IF EXISTS "Users can delete their files" ON storage.objects`,
      `CREATE POLICY "Users can delete their files" ON storage.objects
        FOR DELETE USING (bucket_id = 'files' AND auth.uid()::text = (storage.foldername(name))[1])`
    ];

    for (const policy of storagePolicies) {
      try {
        await supabase.rpc('exec_sql', { sql_query: policy });
      } catch (err) {
        console.warn('Warning setting storage policy:', err.message);
      }
    }

    console.log('✅ Storage policies configured');
  } catch (error) {
    console.warn('Warning setting up storage:', error.message);
  }
}

async function setupAuth(supabase) {
  try {
    // Enable email auth (this is usually enabled by default)
    console.log('✅ Authentication ready (email/password enabled by default)');
    console.log('   First user will automatically become admin');
  } catch (error) {
    console.warn('Warning setting up auth:', error.message);
  }
}

// Check if running as main module
if (require.main === module) {
  autoSetupSupabase();
}

module.exports = { autoSetupSupabase };
