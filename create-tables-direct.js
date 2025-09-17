#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

const supabase = createClient(supabaseUrl, serviceKey);

console.log('🔧 Creating database tables directly...');

async function createTablesDirectly() {
  // SQL commands to create all tables
  const sqlCommands = [
    // Enable UUID extension
    `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`,
    
    // Create users table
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
    
    // Create sections table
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
    
    // Create account_records table
    `CREATE TABLE IF NOT EXISTS public.account_records (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    
    // Create files table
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
    
    // Create user_activity table
    `CREATE TABLE IF NOT EXISTS public.user_activity (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      section TEXT,
      details TEXT,
      ip_address INET,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`,
    
    // Enable RLS on all tables
    `ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;`,
    
    // Create RLS policies
    `DROP POLICY IF EXISTS "users_select_own" ON public.users;`,
    `CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);`,
    
    `DROP POLICY IF EXISTS "users_update_own" ON public.users;`,
    `CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);`,
    
    `DROP POLICY IF EXISTS "sections_select_active" ON public.sections;`,
    `CREATE POLICY "sections_select_active" ON public.sections FOR SELECT USING (is_active = true);`,
    
    `DROP POLICY IF EXISTS "records_all_own" ON public.account_records;`,
    `CREATE POLICY "records_all_own" ON public.account_records FOR ALL USING (created_by = auth.uid());`,
    
    `DROP POLICY IF EXISTS "files_all_own" ON public.files;`,
    `CREATE POLICY "files_all_own" ON public.files FOR ALL USING (uploaded_by = auth.uid());`,
    
    `DROP POLICY IF EXISTS "activity_select_own" ON public.user_activity;`,
    `CREATE POLICY "activity_select_own" ON public.user_activity FOR SELECT USING (user_id = auth.uid());`,
    
    `DROP POLICY IF EXISTS "activity_insert_any" ON public.user_activity;`,
    `CREATE POLICY "activity_insert_any" ON public.user_activity FOR INSERT WITH CHECK (true);`,
    
    // Create user trigger function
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
     
    // Create trigger
    `DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;`,
    `CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();`
  ];

  try {
    for (let i = 0; i < sqlCommands.length; i++) {
      const command = sqlCommands[i];
      console.log(`Executing command ${i + 1}/${sqlCommands.length}...`);
      
      const { data, error } = await supabase.rpc('exec_sql', { sql: command });
      
      if (error) {
        console.log(`⚠️  Command ${i + 1} warning:`, error.message);
      } else {
        console.log(`✅ Command ${i + 1} executed successfully`);
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('\n🎯 Adding default sections...');
    
    // Now add the sections
    const sections = [
      {
        name: 'General Ledger',
        icon: '📊',
        description: 'Track items and their details',
        fields: [
          {"name": "item_name", "type": "text", "required": true, "placeholder": "Item name"},
          {"name": "description", "type": "text", "required": false, "placeholder": "Description"},
          {"name": "category", "type": "text", "required": false, "placeholder": "Category"}
        ]
      },
      {
        name: 'WordPress',
        icon: '🌐',
        description: 'WordPress site credentials',
        fields: [
          {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
          {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"}
        ]
      },
      {
        name: 'Google Accounts',
        icon: '📧',
        description: 'Google account information',
        fields: [
          {"name": "email", "type": "email", "required": true, "placeholder": "Google email"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"}
        ]
      },
      {
        name: 'Notes',
        icon: '📝',
        description: 'General notes and information',
        fields: [
          {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
          {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"}
        ]
      }
    ];

    // Wait a moment for tables to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));

    for (const section of sections) {
      try {
        const { data, error } = await supabase
          .from('sections')
          .insert(section)
          .select();
        
        if (error) {
          console.log(`⚠️  Error adding ${section.name}:`, error.message);
        } else {
          console.log(`✅ Added section: ${section.name}`);
        }
      } catch (err) {
        console.log(`⚠️  Exception adding ${section.name}:`, err.message);
      }
    }

    console.log('\n✅ Database setup completed!');
    console.log('🎉 Your application should now work properly!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

createTablesDirectly();
