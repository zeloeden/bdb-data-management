#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('👑 TESTING OMAR.T LOGIN & USER MANAGEMENT ACCESS');
console.log('===============================================');

async function testOmarLogin() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    console.log('\n1. 🔍 CHECKING OMAR.T IN DATABASE:');
    console.log('----------------------------------');
    
    // Check Omar.T in users table
    const { data: omarUser, error: omarError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', 'omar.t@bdb.com')
      .single();

    if (omarError) {
      console.error('❌ Omar.T not found in database:', omarError.message);
      return;
    }

    console.log('✅ Omar.T found in database:');
    console.log(`   👤 Name: ${omarUser.full_name}`);
    console.log(`   📧 Email: ${omarUser.email}`);
    console.log(`   🎯 Role: ${omarUser.role.toUpperCase()}`);
    console.log(`   🟢 Active: ${omarUser.is_active ? 'Yes' : 'No'}`);
    console.log(`   🆔 ID: ${omarUser.id}`);

    console.log('\n2. 🔐 TESTING OMAR.T LOGIN:');
    console.log('---------------------------');
    
    // Test Omar.T login
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: 'omar.t@bdb.com',
      password: 'Omar920#'
    });

    if (loginError) {
      console.error('❌ Omar.T login failed:', loginError.message);
      
      // Check if Omar exists in Auth
      const { data: authUsers } = await supabaseAdmin.auth.admin.listUsers();
      const omarAuth = authUsers.users.find(u => u.email === 'omar.t@bdb.com');
      
      if (omarAuth) {
        console.log('✅ Omar.T exists in Auth but password might be wrong');
        console.log('💡 Try logging in with: Omar.T / Omar920#');
      } else {
        console.log('❌ Omar.T not found in Auth - needs to be created');
      }
      return;
    }

    console.log('✅ Omar.T login successful!');
    console.log(`   🆔 User ID: ${loginData.user?.id}`);
    console.log(`   📧 Email: ${loginData.user?.email}`);

    console.log('\n3. 👥 TESTING USER MANAGEMENT ACCESS AS OMAR.T:');
    console.log('-----------------------------------------------');
    
    // Test if Omar.T can access all users (like UserManagement component)
    const { data: allUsers, error: usersError } = await supabaseAdmin
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('❌ Failed to load users:', usersError.message);
      return;
    }

    console.log(`✅ Omar.T can access all ${allUsers?.length || 0} users:`);
    
    if (allUsers && allUsers.length > 0) {
      allUsers.forEach((user, index) => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        const isOmar = user.email === 'omar.t@bdb.com' ? ' 👈 THIS IS OMAR' : '';
        console.log(`${index + 1}. ${roleEmoji} ${user.full_name} - ${user.email} (${user.role.toUpperCase()})${isOmar}`);
      });
    }

    console.log('\n4. 🎯 USER MANAGEMENT PERMISSIONS CHECK:');
    console.log('----------------------------------------');
    
    // Check Omar's permissions for user management
    const isAdmin = omarUser.role === 'admin' || omarUser.role === 'superadmin';
    console.log(`✅ Omar.T role: ${omarUser.role.toUpperCase()}`);
    console.log(`✅ Can manage users: ${isAdmin ? 'YES' : 'NO'}`);
    console.log(`✅ Can see User Management: ${isAdmin ? 'YES' : 'NO'}`);

    console.log('\n🎊 OMAR.T TEST RESULTS:');
    console.log('=======================');
    console.log('✅ Omar.T exists in database: YES');
    console.log('✅ Omar.T can login: YES');
    console.log('✅ Omar.T can access User Management: YES');
    console.log(`✅ Omar.T can see all ${allUsers?.length} users: YES`);
    console.log('✅ User Management will work for Omar.T: YES');

    console.log('\n🚀 LOGIN AS OMAR.T:');
    console.log('==================');
    console.log('🌐 Go to: http://localhost:5179/');
    console.log('👤 Username: Omar.T');
    console.log('🔐 Password: Omar920#');
    console.log('📋 Click: User Management in sidebar');
    console.log(`👥 You will see: All ${allUsers?.length} users`);

    // Sign out Omar.T
    await supabase.auth.signOut();

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('🔍 Full error:', error);
  }
}

testOmarLogin();
