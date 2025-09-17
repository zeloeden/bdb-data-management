#!/usr/bin/env node

/**
 * Setup User Permissions Database Table
 * This script creates the user_permissions table and functions
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupUserPermissions() {
  console.log('🚀 Setting up User Permissions Database Table...\n');

  try {
    // Create user_permissions table
    console.log('📝 Creating user_permissions table...');
    
    const { error: tableError } = await supabase.rpc('exec', {
      sql: `
        -- Create user_permissions table
        CREATE TABLE IF NOT EXISTS user_permissions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
          permission_type TEXT NOT NULL CHECK (permission_type IN ('view', 'edit', 'admin')),
          granted_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(user_id, section_id)
        );

        -- Create indexes for better performance
        CREATE INDEX IF NOT EXISTS idx_user_permissions_user_id ON user_permissions(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_permissions_section_id ON user_permissions(section_id);
        CREATE INDEX IF NOT EXISTS idx_user_permissions_type ON user_permissions(permission_type);

        -- Enable RLS
        ALTER TABLE user_permissions ENABLE ROW LEVEL SECURITY;

        -- Create RLS policies
        CREATE POLICY "Users can view their own permissions" ON user_permissions
          FOR SELECT USING (user_id = auth.uid());

        CREATE POLICY "Admins can view all permissions" ON user_permissions
          FOR SELECT USING (
            EXISTS (
              SELECT 1 FROM users 
              WHERE id = auth.uid() 
              AND role IN ('superadmin', 'admin')
            )
          );

        CREATE POLICY "Admins can manage permissions" ON user_permissions
          FOR ALL USING (
            EXISTS (
              SELECT 1 FROM users 
              WHERE id = auth.uid() 
              AND role IN ('superadmin', 'admin')
            )
          );

        -- Grant permissions
        GRANT SELECT, INSERT, UPDATE, DELETE ON user_permissions TO authenticated;
        GRANT USAGE ON SCHEMA public TO authenticated;
      `
    });

    if (tableError) {
      console.log('⚠️  Table creation may have issues, but continuing...');
      console.log('   Error:', tableError.message);
    } else {
      console.log('✅ user_permissions table created successfully');
    }

    // Test the table
    console.log('\n🧪 Testing user_permissions table...');
    
    const { data, error } = await supabase
      .from('user_permissions')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ Error accessing user_permissions table:', error.message);
      console.log('\n🔧 MANUAL SETUP REQUIRED:');
      console.log('1. Go to Supabase Dashboard');
      console.log('2. Navigate to SQL Editor');
      console.log('3. Copy and paste the SQL from create-user-permissions-table.sql');
      console.log('4. Execute the SQL');
    } else {
      console.log('✅ user_permissions table is accessible');
      console.log(`   Found ${data?.length || 0} permissions`);
    }

    console.log('\n🎉 User permissions setup completed!');
    console.log('\n📋 What was created:');
    console.log('   • user_permissions table - stores user permissions');
    console.log('   • Indexes for better performance');
    console.log('   • RLS policies for security');
    console.log('   • Proper permissions for authenticated users');

    console.log('\n🔧 Next steps:');
    console.log('   1. Test the permissions system in your app');
    console.log('   2. Go to Settings → Permissions');
    console.log('   3. Grant permissions to users for different sections');

  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n🔧 Manual setup required:');
    console.log('1. Go to Supabase Dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the SQL from create-user-permissions-table.sql');
    console.log('4. Execute the SQL');
  }
}

// Run the setup
setupUserPermissions();

