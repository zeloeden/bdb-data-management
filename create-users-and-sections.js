#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Creating users and special sections...');

async function createUsersAndSections() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Create users
    const users = [
      {
        email: 'omar.t@bdb.com',
        password: 'Omar920#',
        username: 'Omar.T',
        full_name: 'Omar T',
        role: 'superadmin'
      },
      {
        email: 'hayder.z@bdb.com', 
        password: 'amory',
        username: 'Hayder.Z',
        full_name: 'Hayder Z',
        role: 'admin'
      },
      {
        email: 'reda@bdb.com',
        password: 'reda05',
        username: 'Reda',
        full_name: 'Reda',
        role: 'editor'
      }
    ];

    console.log('👥 Creating users...');
    
    for (const userData of users) {
      try {
        // Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: userData.email,
          password: userData.password,
          email_confirm: true,
          user_metadata: {
            full_name: userData.full_name,
            username: userData.username
          }
        });

        if (authError && !authError.message.includes('already registered')) {
          console.log(`⚠️  Auth error for ${userData.username}:`, authError.message);
          continue;
        }

        // Add user to our users table
        const userId = authData?.user?.id;
        if (userId) {
          const { error: userError } = await supabase
            .from('users')
            .upsert({
              id: userId,
              email: userData.email,
              full_name: userData.full_name,
              role: userData.role,
              is_active: true
            });

          if (userError) {
            console.log(`⚠️  User table error for ${userData.username}:`, userError.message);
          } else {
            console.log(`✅ Created user: ${userData.username} (${userData.role})`);
          }
        }
      } catch (err) {
        console.log(`⚠️  Exception creating ${userData.username}:`, err.message);
      }
    }

    console.log('\n📁 Creating special sections...');
    
    // Create Credit Cards section (superadmin only)
    const creditCardSection = {
      name: 'Credit Cards',
      icon: '💳',
      description: 'Credit card information (SUPERADMIN ONLY)',
      fields: [
        {"name": "card_name", "type": "text", "required": true, "placeholder": "Cardholder name"},
        {"name": "card_number", "type": "password", "required": true, "placeholder": "Card number"},
        {"name": "expiry_date", "type": "text", "required": true, "placeholder": "MM/YY"},
        {"name": "cvv", "type": "password", "required": true, "placeholder": "CVV"},
        {"name": "bank_name", "type": "text", "required": false, "placeholder": "Bank name"},
        {"name": "card_type", "type": "text", "required": false, "placeholder": "Visa, Mastercard, etc."},
        {"name": "credit_limit", "type": "number", "required": false, "placeholder": "Credit limit"},
        {"name": "notes", "type": "textarea", "required": false, "placeholder": "Additional notes"}
      ],
      is_superadmin_only: true
    };

    // Create Subscriptions section
    const subscriptionsSection = {
      name: 'Subscriptions',
      icon: '🔄',
      description: 'Website and service subscription information',
      fields: [
        {"name": "service_name", "type": "text", "required": true, "placeholder": "Service name"},
        {"name": "website_url", "type": "url", "required": false, "placeholder": "Website URL"},
        {"name": "email", "type": "email", "required": true, "placeholder": "Account email"},
        {"name": "password", "type": "password", "required": false, "placeholder": "Account password"},
        {"name": "subscription_plan", "type": "text", "required": false, "placeholder": "Plan type"},
        {"name": "monthly_cost", "type": "number", "required": false, "placeholder": "Monthly cost"},
        {"name": "billing_date", "type": "text", "required": false, "placeholder": "Billing date"},
        {"name": "renewal_date", "type": "date", "required": false, "placeholder": "Next renewal"},
        {"name": "status", "type": "text", "required": false, "placeholder": "Active, Cancelled, etc."},
        {"name": "notes", "type": "textarea", "required": false, "placeholder": "Additional notes"}
      ]
    };

    // Add sections
    const sections = [creditCardSection, subscriptionsSection];
    
    for (const section of sections) {
      try {
        const { data, error } = await supabase
          .from('sections')
          .upsert(section, { onConflict: 'name' })
          .select();
        
        if (error) {
          console.log(`⚠️  Error creating ${section.name}:`, error.message);
        } else {
          console.log(`✅ Created section: ${section.name} ${section.is_superadmin_only ? '(SUPERADMIN ONLY)' : ''}`);
        }
      } catch (err) {
        console.log(`⚠️  Exception creating ${section.name}:`, err.message);
      }
    }

    console.log('\n🔐 Setting up superadmin permissions...');
    
    // Add superadmin role to database if not exists
    try {
      await supabase.rpc('exec_sql', { 
        sql: `ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
              ALTER TABLE public.users ADD CONSTRAINT users_role_check 
              CHECK (role IN ('superadmin', 'admin', 'editor', 'viewer', 'custom'));` 
      });
      console.log('✅ Superadmin role added to database');
    } catch (err) {
      console.log('⚠️  Role constraint update:', err.message);
    }

    console.log('\n✅ Setup completed!');
    console.log('\n🔑 Login Credentials:');
    console.log('1. SUPERADMIN: Omar.T / Omar920#');
    console.log('2. ADMIN: Hayder.Z / amory');
    console.log('3. EDITOR: Reda / reda05');
    console.log('\n📁 Special Sections:');
    console.log('• 💳 Credit Cards (SUPERADMIN ONLY)');
    console.log('• 🔄 Subscriptions (All users)');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

createUsersAndSections();
