#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Adding missing sections...');

async function addMissingSections() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Missing sections to add
    const missingSections = [
      {
        name: 'ChatGPT',
        icon: '🤖',
        description: 'ChatGPT and AI service account details',
        fields: [
          {"name": "email", "type": "email", "required": true, "placeholder": "Email"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "subscription_type", "type": "text", "required": false, "placeholder": "Subscription type"},
          {"name": "api_key", "type": "password", "required": false, "placeholder": "API Key"},
          {"name": "organization", "type": "text", "required": false, "placeholder": "Organization"}
        ]
      },
      {
        name: 'Fingerprint Data',
        icon: '👆',
        description: 'Biometric authentication and fingerprint data',
        fields: [
          {"name": "device_name", "type": "text", "required": true, "placeholder": "Device name"},
          {"name": "fingerprint_id", "type": "text", "required": true, "placeholder": "Fingerprint ID"},
          {"name": "status", "type": "text", "required": false, "placeholder": "Status"},
          {"name": "enrollment_date", "type": "date", "required": false, "placeholder": "Enrollment date"},
          {"name": "last_used", "type": "date", "required": false, "placeholder": "Last used"}
        ]
      },
      {
        name: 'Microsoft Accounts',
        icon: '🏢',
        description: 'Microsoft account credentials and Office subscriptions',
        fields: [
          {"name": "email", "type": "email", "required": true, "placeholder": "Microsoft email"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "subscription", "type": "text", "required": false, "placeholder": "Subscription type"},
          {"name": "license_key", "type": "text", "required": false, "placeholder": "License key"},
          {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"}
        ]
      },
      {
        name: 'Social Media',
        icon: '📲',
        description: 'Social media account credentials and details',
        fields: [
          {"name": "platform", "type": "text", "required": true, "placeholder": "Platform (Facebook, Twitter, etc.)"},
          {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
          {"name": "email", "type": "email", "required": false, "placeholder": "Email"},
          {"name": "password", "type": "password", "required": false, "placeholder": "Password"},
          {"name": "profile_url", "type": "url", "required": false, "placeholder": "Profile URL"}
        ]
      },
      {
        name: 'Users Database',
        icon: '👥',
        description: 'Store user credentials and contact information',
        fields: [
          {"name": "full_name", "type": "text", "required": true, "placeholder": "Full name"},
          {"name": "username", "type": "text", "required": false, "placeholder": "Username"},
          {"name": "email", "type": "email", "required": true, "placeholder": "Email address"},
          {"name": "password", "type": "password", "required": false, "placeholder": "Password"},
          {"name": "phone", "type": "text", "required": false, "placeholder": "Phone number"},
          {"name": "role", "type": "text", "required": false, "placeholder": "Role/Position"},
          {"name": "department", "type": "text", "required": false, "placeholder": "Department"},
          {"name": "notes", "type": "textarea", "required": false, "placeholder": "Additional notes"}
        ]
      }
    ];

    console.log('📋 Adding missing sections...');
    
    for (const section of missingSections) {
      try {
        const { data, error } = await supabase
          .from('sections')
          .upsert(section, { onConflict: 'name' })
          .select();
        
        if (error) {
          console.log(`⚠️  Error with ${section.name}:`, error.message);
        } else {
          console.log(`✅ Added section: ${section.name}`);
        }
      } catch (err) {
        console.log(`⚠️  Exception with ${section.name}:`, err.message);
      }
    }

    // Check final count
    const { data: allSections } = await supabase
      .from('sections')
      .select('*')
      .order('name');

    console.log('\n✅ Section setup completed!');
    console.log('📊 Total sections:', allSections?.length || 0);
    console.log('\nAll sections:');
    allSections?.forEach((section, index) => {
      console.log(`${index + 1}. ${section.icon} ${section.name}`);
    });

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

addMissingSections();
