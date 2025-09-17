#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔍 Checking admin account status...');

async function checkAdmin() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Check users in database
    const { data: users, error } = await supabase
      .from('users')
      .select('*');

    if (error) {
      console.error('❌ Error checking users:', error.message);
      return;
    }

    console.log('👥 Users in database:', users?.length || 0);
    
    if (users && users.length > 0) {
      users.forEach(user => {
        console.log(`📧 ${user.email} - Role: ${user.role} - Active: ${user.is_active}`);
      });
      
      const adminUser = users.find(u => u.role === 'admin');
      if (adminUser) {
        console.log('\n✅ Admin account found!');
        console.log('📧 Email: admin@bdb.com');
        console.log('🔑 Password: admin123456');
        console.log('🚀 Login at: http://localhost:5174/');
      } else {
        console.log('\n⚠️  No admin user found. Making first user admin...');
        const firstUser = users[0];
        const { error: updateError } = await supabase
          .from('users')
          .update({ role: 'admin' })
          .eq('id', firstUser.id);
        
        if (!updateError) {
          console.log(`✅ Made ${firstUser.email} an admin!`);
        }
      }
    } else {
      console.log('📝 No users found. Database trigger will make first registered user admin.');
    }

  } catch (error) {
    console.error('❌ Check failed:', error.message);
  }
}

checkAdmin();
