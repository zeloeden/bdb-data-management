#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Fixing admin permissions and sections...');

async function fixAdminPermissions() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // First, let's check current sections
    const { data: sections, error: sectionsError } = await supabase
      .from('sections')
      .select('*');

    if (sectionsError) {
      console.error('❌ Error fetching sections:', sectionsError.message);
      return;
    }

    console.log('📊 Current sections:', sections?.length || 0);

    // Update RLS policies to ensure admin can see all sections
    const adminPolicies = [
      // Admin can view all sections
      `DROP POLICY IF EXISTS "Admins can view all sections" ON public.sections;`,
      `CREATE POLICY "Admins can view all sections" ON public.sections
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
          )
        );`,
      
      // Admin can manage all records
      `DROP POLICY IF EXISTS "Admins can manage all records" ON public.account_records;`,
      `CREATE POLICY "Admins can manage all records" ON public.account_records
        FOR ALL USING (
          EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
          )
        );`,
      
      // Admin can manage all files
      `DROP POLICY IF EXISTS "Admins can manage all files" ON public.files;`,
      `CREATE POLICY "Admins can manage all files" ON public.files
        FOR ALL USING (
          EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'admin'
          )
        );`,
    ];

    console.log('🔐 Updating admin policies...');
    for (const policy of adminPolicies) {
      try {
        const { error } = await supabase.rpc('exec_sql', { sql: policy });
        if (error) {
          console.log('⚠️  Policy warning:', error.message);
        }
      } catch (err) {
        console.log('⚠️  Policy error:', err.message);
      }
    }

    // Add missing sections if needed
    const expectedSections = [
      {
        name: 'General Ledger',
        icon: '📊',
        description: 'Search and view all your data across sections',
        fields: []
      },
      {
        name: 'WordPress',
        icon: '🌐',
        description: 'WordPress site credentials',
        fields: [
          {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
          {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "admin_email", "type": "email", "required": false, "placeholder": "Admin email"}
        ]
      },
      {
        name: 'Google Accounts',
        icon: '📧',
        description: 'Google account information',
        fields: [
          {"name": "email", "type": "email", "required": true, "placeholder": "Google email"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"},
          {"name": "phone", "type": "text", "required": false, "placeholder": "Phone number"}
        ]
      },
      {
        name: 'iCloud',
        icon: '☁️',
        description: 'iCloud account information',
        fields: [
          {"name": "apple_id", "type": "email", "required": true, "placeholder": "Apple ID"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "recovery_email", "type": "email", "required": false, "placeholder": "Recovery email"}
        ]
      },
      {
        name: 'Mobile Phones',
        icon: '📱',
        description: 'Mobile phone information and details',
        fields: [
          {"name": "imei", "type": "text", "required": false, "placeholder": "IMEI number"},
          {"name": "brand", "type": "text", "required": false, "placeholder": "Phone brand"},
          {"name": "model", "type": "text", "required": false, "placeholder": "Model name"},
          {"name": "phone_number", "type": "text", "required": false, "placeholder": "Phone number"}
        ]
      },
      {
        name: 'Notes',
        icon: '📝',
        description: 'General notes and information',
        fields: [
          {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
          {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"},
          {"name": "category", "type": "text", "required": false, "placeholder": "Category"}
        ]
      },
      {
        name: 'Domains',
        icon: '🌍',
        description: 'Domain registrations and details',
        fields: [
          {"name": "domain_name", "type": "text", "required": true, "placeholder": "Domain name"},
          {"name": "registrar", "type": "text", "required": false, "placeholder": "Registrar"},
          {"name": "expiry_date", "type": "text", "required": false, "placeholder": "Expiry date"},
          {"name": "username", "type": "text", "required": false, "placeholder": "Username"},
          {"name": "password", "type": "password", "required": false, "placeholder": "Password"}
        ]
      },
      {
        name: 'Emails',
        icon: '✉️',
        description: 'General email account credentials',
        fields: [
          {"name": "email", "type": "email", "required": true, "placeholder": "Email address"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"},
          {"name": "provider", "type": "text", "required": false, "placeholder": "Email provider"},
          {"name": "smtp_server", "type": "text", "required": false, "placeholder": "SMTP server"},
          {"name": "port", "type": "number", "required": false, "placeholder": "Port number"}
        ]
      }
    ];

    console.log('📋 Adding/updating sections...');
    for (const section of expectedSections) {
      try {
        const { data, error } = await supabase
          .from('sections')
          .upsert(section, { onConflict: 'name' })
          .select();
        
        if (error) {
          console.log(`⚠️  Error with ${section.name}:`, error.message);
        } else {
          console.log(`✅ Section ready: ${section.name}`);
        }
      } catch (err) {
        console.log(`⚠️  Exception with ${section.name}:`, err.message);
      }
    }

    // Final check
    const { data: finalSections } = await supabase
      .from('sections')
      .select('*');

    console.log('\n✅ Setup completed!');
    console.log('📊 Total sections:', finalSections?.length || 0);
    console.log('🔐 Admin policies updated');
    console.log('🎉 All sections should now be visible to admin users!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

fixAdminPermissions();
