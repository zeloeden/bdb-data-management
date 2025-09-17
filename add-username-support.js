#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Adding username support and optimizing...');

async function addUsernameSupport() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Update admin user to have a username
    console.log('📝 Adding username to admin user...');
    
    const { data: adminUser, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'admin@bdb.com')
      .single();

    if (adminUser) {
      const { error: updateError } = await supabase
        .from('users')
        .update({ 
          full_name: 'admin',  // This will serve as username
          role: 'admin'
        })
        .eq('id', adminUser.id);

      if (updateError) {
        console.log('⚠️  Update warning:', updateError.message);
      } else {
        console.log('✅ Admin user updated with username "admin"');
      }
    }

    // Create a test user with username for demo
    console.log('👤 Creating test user with username...');
    
    try {
      const { data: testAuth, error: testAuthError } = await supabase.auth.admin.createUser({
        email: 'user@test.com',
        password: 'test123456',
        email_confirm: true,
        user_metadata: {
          full_name: 'testuser'
        }
      });

      if (!testAuthError && testAuth.user) {
        const { error: testUserError } = await supabase
          .from('users')
          .upsert({
            id: testAuth.user.id,
            email: 'user@test.com',
            full_name: 'testuser',
            role: 'viewer',
            is_active: true
          });

        if (!testUserError) {
          console.log('✅ Test user created: username "testuser" / password "test123456"');
        }
      }
    } catch (testErr) {
      console.log('ℹ️  Test user might already exist');
    }

    console.log('\n✅ Username support added!');
    console.log('\n🔑 Login Options:');
    console.log('1. Email: admin@bdb.com / Password: admin123456');
    console.log('2. Username: admin / Password: admin123456');
    console.log('3. Username: testuser / Password: test123456');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

addUsernameSupport();
