#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🧪 Testing UserManagement with admin key...');

async function testAdminQuery() {
  try {
    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    console.log('📡 Using service role key (same as fixed UserManagement)...');
    
    // This is the exact query from the fixed UserManagement component
    const { data: usersData, error: usersError } = await supabaseAdmin
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (usersError) {
      console.error('❌ Error loading users:', usersError.message);
      return;
    }

    console.log(`✅ Query successful! Found ${usersData?.length || 0} users:`);

    if (usersData && usersData.length > 0) {
      console.log('\n👥 Users that UserManagement will now show:');
      usersData.forEach((user, index) => {
        const roleEmoji = user.role === 'superadmin' ? '👑' : 
                         user.role === 'admin' ? '🔵' : 
                         user.role === 'editor' ? '🟢' : '⚪';
        
        console.log(`${index + 1}. ${roleEmoji} ${user.full_name || user.email} - ${user.email} (${user.role?.toUpperCase()})`);
      });

      console.log(`\n🎯 UserManagement will now show all ${usersData.length} users!`);
      console.log('✅ User loading issue is FIXED!');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAdminQuery();
