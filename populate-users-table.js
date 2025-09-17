#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('👥 Populating users table...');

async function populateUsersTable() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Get users from Auth
    console.log('📡 Getting users from Supabase Auth...');
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();

    if (authError) {
      console.error('❌ Auth error:', authError);
      return;
    }

    console.log(`✅ Found ${authUsers.users.length} users in Auth`);

    // Check current users table
    const { data: existingUsers } = await supabase
      .from('users')
      .select('email');

    const existingEmails = existingUsers?.map(u => u.email) || [];
    console.log(`📋 Existing users in table: ${existingEmails.length}`);

    // Create users data
    const usersToInsert = [];

    authUsers.users.forEach(authUser => {
      if (!existingEmails.includes(authUser.email)) {
        let role = 'viewer';
        let fullName = authUser.user_metadata?.full_name || authUser.email.split('@')[0];

        // Set roles based on email
        if (authUser.email === 'omar.t@bdb.com') {
          role = 'superadmin';
          fullName = 'Omar T';
        } else if (authUser.email === 'hayder.z@bdb.com') {
          role = 'admin';
          fullName = 'Hayder Z';
        } else if (authUser.email === 'reda@bdb.com') {
          role = 'editor';
          fullName = 'Reda';
        } else if (authUser.email === 'admin@bdb.com') {
          role = 'admin';
          fullName = 'Admin';
        }

        usersToInsert.push({
          id: authUser.id,
          email: authUser.email,
          full_name: fullName,
          role: role,
          permissions: [],
          is_active: true,
          created_at: authUser.created_at,
          updated_at: new Date().toISOString(),
          created_by: 'system'
        });
      }
    });

    if (usersToInsert.length > 0) {
      console.log(`➕ Inserting ${usersToInsert.length} users into table...`);
      
      const { data: insertedUsers, error: insertError } = await supabase
        .from('users')
        .insert(usersToInsert)
        .select();

      if (insertError) {
        console.error('❌ Insert error:', insertError);
        return;
      }

      console.log('✅ Successfully inserted users:');
      insertedUsers.forEach(user => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        console.log(`   ${roleEmoji} ${user.full_name} - ${user.email} (${user.role.toUpperCase()})`);
      });
    } else {
      console.log('ℹ️  All users already exist in table');
    }

    // Final verification
    console.log('\n🔍 Final verification...');
    const { data: finalUsers } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    console.log(`✅ Total users in table: ${finalUsers?.length || 0}`);
    if (finalUsers && finalUsers.length > 0) {
      finalUsers.forEach(user => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        console.log(`   ${roleEmoji} ${user.full_name} - ${user.email} (${user.role.toUpperCase()})`);
      });
    }

    console.log('\n🎯 User Management is ready to use!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

populateUsersTable();
