#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

const supabase = createClient(supabaseUrl, serviceKey);

console.log('🔧 Fixing sections table...');

async function fixSections() {
  try {
    // First, let's check if the table exists and what's in it
    const { data: existingSections, error: selectError } = await supabase
      .from('sections')
      .select('*');

    console.log('Current sections:', existingSections?.length || 0);
    
    if (selectError) {
      console.log('Error reading sections:', selectError.message);
      return;
    }

    // If we have sections, we're good
    if (existingSections && existingSections.length > 0) {
      console.log('✅ Sections table has data:', existingSections.length, 'sections');
      return;
    }

    // Add sections one by one
    const sections = [
      {
        name: 'General Ledger',
        icon: '📊',
        description: 'Track items and their details',
        fields: [
          {"name": "item_name", "type": "text", "required": true, "placeholder": "Item name"},
          {"name": "description", "type": "text", "required": false, "placeholder": "Description"},
          {"name": "category", "type": "text", "required": false, "placeholder": "Category"}
        ]
      },
      {
        name: 'WordPress',
        icon: '🌐',
        description: 'WordPress site credentials',
        fields: [
          {"name": "site_url", "type": "url", "required": true, "placeholder": "Site URL"},
          {"name": "username", "type": "text", "required": true, "placeholder": "Username"},
          {"name": "password", "type": "password", "required": true, "placeholder": "Password"}
        ]
      },
      {
        name: 'Notes',
        icon: '📝',
        description: 'General notes and information',
        fields: [
          {"name": "title", "type": "text", "required": true, "placeholder": "Note title"},
          {"name": "content", "type": "textarea", "required": true, "placeholder": "Note content"}
        ]
      }
    ];

    for (const section of sections) {
      try {
        const { data, error } = await supabase
          .from('sections')
          .insert(section)
          .select();
        
        if (error) {
          console.log(`Error adding ${section.name}:`, error.message);
        } else {
          console.log(`✅ Added section: ${section.name}`);
        }
      } catch (err) {
        console.log(`Exception adding ${section.name}:`, err.message);
      }
    }

    // Check final count
    const { data: finalSections } = await supabase
      .from('sections')
      .select('*');

    console.log('✅ Final sections count:', finalSections?.length || 0);

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

fixSections();
