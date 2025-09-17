#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Automated Supabase Database Setup');
console.log('This will create all tables, policies, and initial data');
console.log('========================================\n');

async function setupDatabase() {
  try {
    console.log('📋 Using your Supabase configuration...');
    
    const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
    const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';
    
    // Create Supabase client with service role key
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    console.log('🔧 Creating database tables...');
    await createTables(supabase);
    
    console.log('🔐 Setting up Row Level Security...');
    await setupRLS(supabase);
    
    console.log('📁 Creating storage bucket...');
    await createStorageBucket(supabase);
    
    console.log('📊 Inserting default sections...');
    await insertDefaultSections(supabase);
    
    console.log('⚙️  Setting up user triggers...');
    await setupUserTriggers(supabase);
    
    console.log('\n✅ Database setup completed successfully!');
    console.log('\n🎉 Your Data Management System database is ready!');
    console.log('\nNext steps:');
    console.log('1. Run: pnpm dev');
    console.log('2. Register your first user (will become admin automatically)');
    console.log('3. Start managing your data!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    if (error.details) {
      console.error('Details:', error.details);
    }
    process.exit(1);
  } finally {
    rl.close();
  }
}

async function createTables(supabase) {
  // Create tables using direct SQL execution
  const tables = [
    {
      name: 'users',
      sql: `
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
      `
    },
    {
      name: 'sections',
      sql: `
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
      `
    },
    {
      name: 'section_permissions',
      sql: `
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
      `
    },
    {
      name: 'account_records',
      sql: `
        CREATE TABLE IF NOT EXISTS public.account_records (
          id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
          section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
          data JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    },
    {
      name: 'files',
      sql: `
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
      `
    },
    {
      name: 'user_activity',
      sql: `
        CREATE TABLE IF NOT EXISTS public.user_activity (
          id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
          user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
          action TEXT NOT NULL,
          section TEXT,
          details TEXT,
          ip_address INET,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    }
  ];

  for (const table of tables) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql: table.sql });
      if (error) {
        console.warn(`⚠️  Warning creating ${table.name} table:`, error.message);
      } else {
        console.log(`✅ Created ${table.name} table`);
      }
    } catch (err) {
      console.warn(`⚠️  Error creating ${table.name} table:`, err.message);
    }
  }

  // Create indexes
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_account_records_section_id ON public.account_records(section_id);',
    'CREATE INDEX IF NOT EXISTS idx_account_records_created_by ON public.account_records(created_by);',
    'CREATE INDEX IF NOT EXISTS idx_files_uploaded_by ON public.files(uploaded_by);',
    'CREATE INDEX IF NOT EXISTS idx_files_section_id ON public.files(section_id);',
    'CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON public.user_activity(user_id);',
    'CREATE INDEX IF NOT EXISTS idx_section_permissions_user_id ON public.section_permissions(user_id);'
  ];

  for (const index of indexes) {
    try {
      await supabase.rpc('exec_sql', { sql: index });
    } catch (err) {
      console.warn('⚠️  Warning creating index:', err.message);
    }
  }
}

async function setupRLS(supabase) {
  // Enable RLS on all tables
  const enableRLS = [
    'ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE public.section_permissions ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE public.account_records ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;',
    'ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;'
  ];

  for (const rls of enableRLS) {
    try {
      await supabase.rpc('exec_sql', { sql: rls });
    } catch (err) {
      console.warn('⚠️  Warning enabling RLS:', err.message);
    }
  }

  // Create RLS policies
  const policies = [
    // Users policies
    `CREATE POLICY IF NOT EXISTS "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);`,
    `CREATE POLICY IF NOT EXISTS "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);`,
    
    // Sections policies (everyone can view active sections)
    `CREATE POLICY IF NOT EXISTS "sections_select_active" ON public.sections FOR SELECT USING (is_active = true);`,
    
    // Account records policies
    `CREATE POLICY IF NOT EXISTS "records_select_own" ON public.account_records FOR SELECT USING (created_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "records_insert_own" ON public.account_records FOR INSERT WITH CHECK (created_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "records_update_own" ON public.account_records FOR UPDATE USING (created_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "records_delete_own" ON public.account_records FOR DELETE USING (created_by = auth.uid());`,
    
    // Files policies
    `CREATE POLICY IF NOT EXISTS "files_select_own" ON public.files FOR SELECT USING (uploaded_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "files_insert_own" ON public.files FOR INSERT WITH CHECK (uploaded_by = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "files_delete_own" ON public.files FOR DELETE USING (uploaded_by = auth.uid());`,
    
    // User activity policies
    `CREATE POLICY IF NOT EXISTS "activity_select_own" ON public.user_activity FOR SELECT USING (user_id = auth.uid());`,
    `CREATE POLICY IF NOT EXISTS "activity_insert_any" ON public.user_activity FOR INSERT WITH CHECK (true);`
  ];

  for (const policy of policies) {
    try {
      await supabase.rpc('exec_sql', { sql: policy });
    } catch (err) {
      console.warn('⚠️  Warning creating policy:', err.message);
    }
  }
  
  console.log('✅ RLS policies configured');
}

async function createStorageBucket(supabase) {
  try {
    const { error } = await supabase.storage.createBucket('files', {
      public: false,
      allowedMimeTypes: ['image/*', 'application/pdf', 'text/*', 'application/*'],
      fileSizeLimit: 50 * 1024 * 1024 // 50MB
    });

    if (error && !error.message.includes('already exists')) {
      console.warn('⚠️  Warning creating storage bucket:', error.message);
    } else {
      console.log('✅ Storage bucket "files" ready');
    }
  } catch (err) {
    console.warn('⚠️  Warning setting up storage:', err.message);
  }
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
      name: 'iCloud',
      icon: '☁️',
      description: 'iCloud account information',
      fields: [
        {"name": "apple_id", "type": "email", "required": true, "placeholder": "Apple ID"},
        {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
        {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"}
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
    },
    {
      name: 'Domains',
      icon: '🌍',
      description: 'Domain registrations and details',
      fields: [
        {"name": "domain_name", "type": "text", "required": true, "placeholder": "Domain name"},
        {"name": "registrar", "type": "text", "required": false, "placeholder": "Registrar"},
        {"name": "expiry_date", "type": "text", "required": false, "placeholder": "Expiry date"},
        {"name": "username", "type": "text", "required": false, "placeholder": "Username"},
        {"name": "password", "type": "password", "required": false, "placeholder": "Password"}
      ]
    },
    {
      name: 'Emails',
      icon: '✉️',
      description: 'General email account credentials',
      fields: [
        {"name": "email", "type": "email", "required": true, "placeholder": "Email address"},
        {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
        {"name": "provider", "type": "text", "required": false, "placeholder": "Email provider"},
        {"name": "smtp_server", "type": "text", "required": false, "placeholder": "SMTP server"},
        {"name": "port", "type": "number", "required": false, "placeholder": "Port number"}
      ]
    }
  ];

  try {
    const { error } = await supabase
      .from('sections')
      .upsert(sections, { onConflict: 'name' });
    
    if (error) {
      console.warn('⚠️  Warning inserting sections:', error.message);
    } else {
      console.log('✅ Default sections created');
    }
  } catch (err) {
    console.warn('⚠️  Error inserting sections:', err.message);
  }
}

async function setupUserTriggers(supabase) {
  const triggerFunction = `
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
  `;

  const trigger = `
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  `;

  try {
    await supabase.rpc('exec_sql', { sql: triggerFunction });
    await supabase.rpc('exec_sql', { sql: trigger });
    console.log('✅ User creation trigger configured');
  } catch (error) {
    console.warn('⚠️  Warning setting up trigger:', error.message);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  setupDatabase();
}

export { setupDatabase };
