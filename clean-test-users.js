#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🧹 Cleaning up test users...');

async function cleanTestUsers() {
  try {
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    // Get all users
    const { data: allUsers } = await supabaseAdmin
      .from('users')
      .select('*');

    console.log(`📋 Found ${allUsers?.length || 0} total users`);

    // Identify test users to remove
    const testEmails = ['test.user@example.com', 'asd@yahoo.com', 'test@example.com'];
    const testUsers = allUsers?.filter(user => testEmails.includes(user.email)) || [];

    if (testUsers.length > 0) {
      console.log(`🗑️  Removing ${testUsers.length} test users:`);
      
      for (const user of testUsers) {
        console.log(`   Removing: ${user.full_name} - ${user.email}`);
        
        // Remove from database
        await supabaseAdmin
          .from('users')
          .delete()
          .eq('id', user.id);

        // Remove from Auth
        try {
          await supabaseAdmin.auth.admin.deleteUser(user.id);
        } catch (authError) {
          console.log(`   ⚠️  Auth deletion failed for ${user.email} (may not exist)`);
        }
      }
      
      console.log('✅ Test users cleaned up');
    } else {
      console.log('ℹ️  No test users found to clean');
    }

    // Show final user list
    const { data: finalUsers } = await supabaseAdmin
      .from('users')
      .select('*')
      .order('role', { ascending: false });

    console.log(`\n👥 Final user list (${finalUsers?.length || 0} users):`);
    finalUsers?.forEach((user, index) => {
      const roleEmoji = user.role === 'superadmin' ? '👑' : 
                       user.role === 'admin' ? '🔵' : 
                       user.role === 'editor' ? '🟢' : '⚪';
      console.log(`${index + 1}. ${roleEmoji} ${user.full_name} - ${user.email} (${user.role.toUpperCase()})`);
    });

    console.log('\n🎯 USER MANAGEMENT READY FOR OMAR.T!');

  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
  }
}

cleanTestUsers();
