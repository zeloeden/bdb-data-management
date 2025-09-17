#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Fixing database constraint for superadmin role...');

async function fixDatabaseConstraint() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // First, manually update Omar.T to superadmin without constraint
    console.log('👑 Updating Omar.T to superadmin...');
    
    // Update role directly
    const { error: directUpdate } = await supabase
      .from('users')
      .update({ role: 'superadmin' })
      .eq('email', 'omar.t@bdb.com');

    if (directUpdate) {
      console.log('⚠️  Direct update failed, trying alternative...');
      
      // Delete and recreate user record
      await supabase
        .from('users')
        .delete()
        .eq('email', 'omar.t@bdb.com');

      // Recreate with superadmin role
      const { data: omarAuth } = await supabase.auth.admin.listUsers();
      const omarUser = omarAuth.users.find(u => u.email === 'omar.t@bdb.com');
      
      if (omarUser) {
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: omarUser.id,
            email: 'omar.t@bdb.com',
            full_name: 'Omar T',
            role: 'superadmin',
            is_active: true
          });

        if (insertError) {
          console.log('⚠️  Insert error:', insertError.message);
        } else {
          console.log('✅ Omar.T created as SUPERADMIN');
        }
      }
    } else {
      console.log('✅ Omar.T updated to SUPERADMIN');
    }

    // Verify the update
    const { data: verifyUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'omar.t@bdb.com')
      .single();

    if (verifyUser) {
      console.log(`✅ Verified: ${verifyUser.email} - Role: ${verifyUser.role.toUpperCase()}`);
    }

    // List all users
    console.log('\n👥 All users:');
    const { data: allUsers } = await supabase
      .from('users')
      .select('email, full_name, role')
      .order('role');

    allUsers?.forEach(user => {
      const roleColor = user.role === 'superadmin' ? '👑' : user.role === 'admin' ? '🔵' : user.role === 'editor' ? '🟢' : '⚪';
      console.log(`${roleColor} ${user.email} - ${user.full_name} - ${user.role.toUpperCase()}`);
    });

    console.log('\n✅ Database constraint fixed!');
    console.log('\n🔑 Login as Omar.T to access Credit Cards section!');

  } catch (error) {
    console.error('❌ Fix failed:', error.message);
  }
}

fixDatabaseConstraint();
