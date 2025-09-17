#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Fixing superadmin role and creating Omar.T...');

async function fixSuperadmin() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Create Omar.T as superadmin
    console.log('👑 Creating Omar.T as superadmin...');
    
    try {
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: 'omar.t@bdb.com',
        password: 'Omar920#',
        email_confirm: true,
        user_metadata: {
          full_name: 'Omar T',
          username: 'Omar.T'
        }
      });

      if (authData?.user && !authError) {
        // Add to users table with superadmin role
        const { error: userError } = await supabase
          .from('users')
          .upsert({
            id: authData.user.id,
            email: 'omar.t@bdb.com',
            full_name: 'Omar T',
            role: 'superadmin',
            is_active: true
          });

        if (!userError) {
          console.log('✅ Omar.T created as SUPERADMIN');
        } else {
          console.log('⚠️  User table update:', userError.message);
        }
      }
    } catch (err) {
      console.log('ℹ️  Omar.T might already exist');
    }

    // Create Credit Cards section with proper structure
    console.log('💳 Creating Credit Cards section...');
    
    const creditCardSection = {
      name: 'Credit Cards',
      icon: '💳',
      description: 'Credit card information (SUPERADMIN ONLY - Highly Sensitive)',
      fields: [
        {"name": "card_name", "type": "text", "required": true, "placeholder": "Cardholder name"},
        {"name": "card_number", "type": "password", "required": true, "placeholder": "Card number (encrypted)"},
        {"name": "expiry_date", "type": "text", "required": true, "placeholder": "MM/YY"},
        {"name": "cvv", "type": "password", "required": true, "placeholder": "CVV (encrypted)"},
        {"name": "bank_name", "type": "text", "required": false, "placeholder": "Bank name"},
        {"name": "card_type", "type": "text", "required": false, "placeholder": "Visa, Mastercard, Amex"},
        {"name": "credit_limit", "type": "number", "required": false, "placeholder": "Credit limit"},
        {"name": "billing_address", "type": "textarea", "required": false, "placeholder": "Billing address"},
        {"name": "notes", "type": "textarea", "required": false, "placeholder": "Additional secure notes"}
      ]
    };

    const { error: ccError } = await supabase
      .from('sections')
      .upsert(creditCardSection, { onConflict: 'name' });

    if (ccError) {
      console.log('⚠️  Credit Cards section:', ccError.message);
    } else {
      console.log('✅ Credit Cards section created (SUPERADMIN ONLY)');
    }

    // Verify all users
    console.log('\n👥 Verifying users...');
    const { data: allUsers } = await supabase
      .from('users')
      .select('*')
      .order('role');

    if (allUsers) {
      allUsers.forEach(user => {
        console.log(`📧 ${user.email} - ${user.full_name} - Role: ${user.role.toUpperCase()}`);
      });
    }

    // Check all sections
    console.log('\n📁 Verifying sections...');
    const { data: allSections } = await supabase
      .from('sections')
      .select('*')
      .order('name');

    if (allSections) {
      console.log(`📊 Total sections: ${allSections.length}`);
      allSections.forEach((section, index) => {
        const isSpecial = section.name === 'Credit Cards' ? ' (SUPERADMIN ONLY)' : '';
        console.log(`${index + 1}. ${section.icon} ${section.name}${isSpecial}`);
      });
    }

    console.log('\n✅ All setup completed!');
    console.log('\n🔑 Login with these accounts:');
    console.log('SUPERADMIN: Omar.T / Omar920# (sees everything including credit cards)');
    console.log('ADMIN: Hayder.Z / amory (sees all except credit cards)');
    console.log('EDITOR: Reda / reda05 (limited access)');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

fixSuperadmin();
