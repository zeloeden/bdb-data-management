#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('👑 Adding Omar.T to users table...');

async function addOmarToTable() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Get Omar from Auth
    const { data: authUsers } = await supabase.auth.admin.listUsers();
    const omarAuth = authUsers.users.find(u => u.email === 'omar.t@bdb.com');

    if (!omarAuth) {
      console.log('❌ Omar.T not found in Auth');
      return;
    }

    // Check if Omar already exists in users table
    const { data: existingOmar } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'omar.t@bdb.com')
      .single();

    if (existingOmar) {
      console.log('✅ Omar.T already exists in users table');
      console.log(`   👑 ${existingOmar.full_name} - ${existingOmar.email} (${existingOmar.role.toUpperCase()})`);
      return;
    }

    // Insert Omar into users table
    const omarData = {
      id: omarAuth.id,
      email: 'omar.t@bdb.com',
      full_name: 'Omar T',
      role: 'admin',
      is_active: true,
      created_at: omarAuth.created_at,
      updated_at: new Date().toISOString(),
      created_by: null
    };

    const { data: insertedOmar, error: insertError } = await supabase
      .from('users')
      .insert([omarData])
      .select()
      .single();

    if (insertError) {
      console.error('❌ Insert error:', insertError);
      return;
    }

    console.log('✅ Successfully added Omar.T to users table:');
    console.log(`   👑 ${insertedOmar.full_name} - ${insertedOmar.email} (${insertedOmar.role.toUpperCase()})`);

    // Verify all users
    console.log('\n🔍 All users in table:');
    const { data: allUsers } = await supabase
      .from('users')
      .select('*')
      .order('role', { ascending: false });

    allUsers?.forEach(user => {
      const roleEmoji = user.role === 'superadmin' ? '👑' : 
                       user.role === 'admin' ? '🔵' : 
                       user.role === 'editor' ? '🟢' : '⚪';
      console.log(`   ${roleEmoji} ${user.full_name} - ${user.email} (${user.role.toUpperCase()})`);
    });

    console.log('\n🎯 User Management now has all users including Omar.T (superadmin)!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

addOmarToTable();
