#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔍 Checking users table structure...');

async function checkUsersTable() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Get existing users to see what columns exist
    console.log('📋 Getting existing users...');
    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Error:', error);
      return;
    }

    if (users && users.length > 0) {
      console.log('✅ Users table columns:');
      console.log(Object.keys(users[0]));
    } else {
      console.log('ℹ️  No users found, trying to get table info...');
    }

    // Get all users
    const { data: allUsers } = await supabase
      .from('users')
      .select('*');

    console.log(`\n👥 Found ${allUsers?.length || 0} users in table:`);
    if (allUsers && allUsers.length > 0) {
      allUsers.forEach(user => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        console.log(`   ${roleEmoji} ${user.full_name || user.email} - ${user.email} (${user.role?.toUpperCase() || 'NO ROLE'})`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkUsersTable();
