#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';

console.log('🧪 Testing exact query used by UserManagement component...');

async function testUserQuery() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('📡 Using anon key (same as UserManagement component)...');
    
    // This is the exact query from the UserManagement component
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('❌ Error loading users:', usersError.message);
      console.error('🔍 Full error:', usersError);
      return;
    }

    console.log(`✅ Query successful! Found ${usersData?.length || 0} users:`);

    if (usersData && usersData.length > 0) {
      console.log('\n👥 Users returned by anon key query:');
      usersData.forEach((user, index) => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        
        console.log(`${index + 1}. ${roleEmoji} ${user.full_name || user.email}`);
        console.log(`   📧 Email: ${user.email}`);
        console.log(`   🎯 Role: ${user.role?.toUpperCase() || 'NO ROLE'}`);
        console.log(`   🟢 Active: ${user.is_active ? 'Yes' : 'No'}`);
        console.log('');
      });

      // Transform users like the component does
      console.log('🔄 Transforming users like UserManagement component...');
      const transformedUsers = usersData.map(user => ({
        id: user.id,
        email: user.email,
        full_name: user.full_name || user.email.split('@')[0],
        role: user.role || 'viewer',
        permissions: [], // Default empty permissions since not stored in DB
        is_active: user.is_active ?? true,
        last_login: user.last_login || null,
        created_at: user.created_at,
        updated_at: user.updated_at || user.created_at,
        created_by: user.created_by || null
      }));

      console.log(`✅ Transformed ${transformedUsers.length} users successfully`);
      console.log('\n🎯 This is exactly what UserManagement should show!');
    } else {
      console.log('❌ No users found with anon key');
      console.log('💡 This means UserManagement will show empty list');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testUserQuery();
