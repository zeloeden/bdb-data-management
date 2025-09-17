#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';

console.log('🧪 Testing User Management Database Connection...');

async function testUserManagement() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('📡 Connecting to Supabase...');
    
    // Test database connection by fetching users
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('❌ Database Error:', usersError.message);
      console.error('🔍 Details:', usersError);
      return;
    }

    console.log('✅ Successfully connected to database!');
    console.log(`👥 Found ${usersData?.length || 0} users in the database:`);

    if (usersData && usersData.length > 0) {
      console.log('\n📋 Current Users:');
      usersData.forEach((user, index) => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        
        console.log(`${index + 1}. ${roleEmoji} ${user.full_name || user.email}`);
        console.log(`   📧 Email: ${user.email}`);
        console.log(`   🎯 Role: ${user.role?.toUpperCase() || 'VIEWER'}`);
        console.log(`   🟢 Active: ${user.is_active ? 'Yes' : 'No'}`);
        console.log(`   📅 Created: ${new Date(user.created_at).toLocaleDateString()}`);
        console.log('');
      });
    } else {
      console.log('⚠️  No users found in database');
      console.log('💡 This might mean:');
      console.log('   - Users table is empty');
      console.log('   - Database connection issues');
      console.log('   - Permission problems');
    }

    // Test user activities table
    console.log('🔍 Checking user activities table...');
    try {
      const { data: activitiesData } = await supabase
        .from('user_activities')
        .select('*')
        .limit(5);

      if (activitiesData) {
        console.log(`✅ User activities table exists with ${activitiesData.length} recent entries`);
      }
    } catch (err) {
      console.log('ℹ️  User activities table not found (this is optional)');
    }

    console.log('\n🎯 User Management Test Results:');
    console.log('✅ Database connection: WORKING');
    console.log('✅ Users table access: WORKING');
    console.log(`✅ User count: ${usersData?.length || 0}`);
    console.log('✅ Ready for User Management interface!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('🔍 Full error:', error);
  }
}

testUserManagement();
