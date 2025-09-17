#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

console.log('🚀 Quick Supabase Database Setup');
console.log('Setting up your database automatically...');
console.log('========================================\n');

async function quickSetup() {
  try {
    // Your Supabase configuration
    const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
    const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';
    const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';

    // Create .env file
    const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${anonKey}

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
`;

    fs.writeFileSync('.env', envContent);
    console.log('✅ Environment file created');

    // Create Supabase client with service role key
    const supabase = createClient(supabaseUrl, serviceKey);

    console.log('🔧 Creating database tables...');
    await createAllTables(supabase);
    
    console.log('📁 Setting up storage...');
    await setupStorage(supabase);
    
    console.log('📊 Adding default sections...');
    await addDefaultSections(supabase);
    
    console.log('\n✅ Setup completed successfully!');
    console.log('\n🎉 Your Data Management System is ready!');
    console.log('\nNext steps:');
    console.log('1. Run: pnpm dev');
    console.log('2. Register your first user (will become admin)');
    console.log('3. Start managing your data!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error('This is likely because the tables already exist or there\'s a permission issue.');
    console.log('\n📋 Manual setup required:');
    console.log('1. Go to your Supabase SQL Editor');
    console.log('2. Run the contents of database-schema.sql');
    console.log('3. Create a storage bucket named "files"');
    console.log('4. Then run: pnpm dev');
  }
}

async function createAllTables(supabase) {
  // Try to insert default sections first (this will work if tables exist)
  try {
    const { data: existingSections } = await supabase
      .from('sections')
      .select('id')
      .limit(1);
    
    if (existingSections && existingSections.length > 0) {
      console.log('✅ Database tables already exist');
      return;
    }
  } catch (error) {
    // Tables don't exist, that's fine, we'll create them
  }

  // Create tables using the REST API
  const tables = [
    // Enable UUID extension
    `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`,
    
    // Users table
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
    );`,
    
    // Sections table
    `CREATE TABLE IF NOT EXISTS public.sections (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      icon TEXT NOT NULL,
      description TEXT,
      fields JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    
    // Account records table
    `CREATE TABLE IF NOT EXISTS public.account_records (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    
    // Files table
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
    );`,
    
    // User activity table
    `CREATE TABLE IF NOT EXISTS public.user_activity (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      section TEXT,
      details TEXT,
      ip_address INET,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    
    // Enable RLS
    `ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;`,
    
    // Create policies
    `CREATE POLICY IF NOT EXISTS "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);`,
    `CREATE POLICY IF NOT EXISTS "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);`,
    `CREATE POLICY IF NOT EXISTS "sections_select_active" ON public.sections FOR SELECT USING (is_active = true);`,
    `CREATE POLICY IF NOT EXISTS "records_all_own" ON public.account_records FOR ALL USING (created_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "files_all_own" ON public.files FOR ALL USING (uploaded_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "activity_select_own" ON public.user_activity FOR SELECT USING (user_id = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "activity_insert_any" ON public.user_activity FOR INSERT WITH CHECK (true);`,
    
    // Create user trigger
    `CREATE OR REPLACE FUNCTION public.handle_new_user()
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
     $$ LANGUAGE plpgsql SECURITY DEFINER;`,
     
    `DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;`,
    `CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();`
  ];

  // Execute each SQL statement
  for (let i = 0; i < tables.length; i++) {
    try {
      await supabase.rpc('exec_sql', { sql: tables[i] });
      if (i === 0) console.log('✅ Extensions enabled');
      else if (i <= 5) console.log(`✅ Table ${i} created`);
      else if (i <= 10) console.log(`✅ RLS enabled on table ${i-5}`);
      else if (i <= 17) console.log(`✅ Policy ${i-10} created`);
      else console.log(`✅ Trigger configured`);
    } catch (error) {
      console.warn(`⚠️  Statement ${i + 1}:`, error.message);
    }
  }
}

async function setupStorage(supabase) {
  try {
    const { error } = await supabase.storage.createBucket('files', {
      public: false,
      allowedMimeTypes: ['image/*', 'application/pdf', 'text/*', 'application/*'],
      fileSizeLimit: 50 * 1024 * 1024 // 50MB
    });

    if (error && !error.message.includes('already exists')) {
      console.warn('⚠️  Storage bucket warning:', error.message);
    } else {
      console.log('✅ Storage bucket "files" ready');
    }
  } catch (err) {
    console.warn('⚠️  Storage setup warning:', err.message);
  }
}

async function addDefaultSections(supabase) {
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
      console.warn('⚠️  Sections warning:', error.message);
    } else {
      console.log('✅ Default sections added');
    }
  } catch (err) {
    console.warn('⚠️  Sections error:', err.message);
  }
}

// Run the setup
quickSetup();
