#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Updating Omar.T to superadmin role...');

async function updateOmarRole() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Find Omar.T user and update role
    const { data: omarUser, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'omar.t@bdb.com')
      .single();

    if (omarUser) {
      const { error: updateError } = await supabase
        .from('users')
        .update({ role: 'superadmin' })
        .eq('id', omarUser.id);

      if (updateError) {
        console.log('⚠️  Update error:', updateError.message);
      } else {
        console.log('✅ Omar.T updated to SUPERADMIN role');
      }
    } else {
      console.log('⚠️  Omar.T user not found');
    }

    // Verify all users and their roles
    const { data: allUsers } = await supabase
      .from('users')
      .select('email, full_name, role')
      .order('role');

    console.log('\n👥 Current users:');
    allUsers?.forEach(user => {
      console.log(`📧 ${user.email} - ${user.full_name} - ${user.role.toUpperCase()}`);
    });

    console.log('\n✅ Role update completed!');

  } catch (error) {
    console.error('❌ Update failed:', error.message);
  }
}

updateOmarRole();
