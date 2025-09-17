#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Creating admin account...');

async function createAdminAccount() {
  try {
    // Create Supabase client with service role key (admin privileges)
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Admin account details
    const adminEmail = 'admin@bdb.com';
    const adminPassword = 'admin123456';
    const adminName = 'BDB Admin';

    console.log('📧 Creating admin user in auth system...');
    
    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: adminName
      }
    });

    if (authError) {
      console.error('❌ Error creating auth user:', authError.message);
      return;
    }

    console.log('✅ Auth user created successfully!');
    console.log('📊 Adding user to database...');

    // Add user to our users table with admin role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: adminEmail,
        full_name: adminName,
        role: 'admin',
        is_active: true
      })
      .select();

    if (userError) {
      console.error('❌ Error creating user profile:', userError.message);
      return;
    }

    console.log('✅ Admin account created successfully!');
    console.log('\n🎉 Admin Login Details:');
    console.log('📧 Email:', adminEmail);
    console.log('🔑 Password:', adminPassword);
    console.log('\n🚀 You can now login at: http://localhost:5174/');
    console.log('\n⚠️  IMPORTANT: Change the password after first login!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.log('\n📋 Alternative: Manual Registration');
    console.log('1. Go to http://localhost:5174/');
    console.log('2. Click "Sign Up"');
    console.log('3. Use any email/password');
    console.log('4. First user automatically becomes admin!');
  }
}

createAdminAccount();
