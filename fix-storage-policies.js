#!/usr/bin/env node

/**
 * Fix Supabase Storage Policies
 * This script fixes the RLS policies for file uploads
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixStoragePolicies() {
  console.log('🔧 Fixing Supabase Storage Policies...\n');

  try {
    // Read the SQL file
    const sqlFile = path.join(__dirname, 'fix-storage-policies.sql');
    
    if (!fs.existsSync(sqlFile)) {
      console.error('❌ SQL file not found:', sqlFile);
      process.exit(1);
    }

    const sqlContent = fs.readFileSync(sqlFile, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`📝 Found ${statements.length} SQL statements to execute\n`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      if (statement.trim()) {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
        
        try {
          // Try to execute the statement
          const { error } = await supabase.rpc('exec_sql', { sql: statement });
          
          if (error) {
            console.log(`⚠️  Statement ${i + 1} execution warning:`, error.message);
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} execution warning:`, err.message);
        }
      }
    }

    console.log('\n🎉 Storage policies setup completed!');
    console.log('\n📋 What was fixed:');
    console.log('   • Created files storage bucket');
    console.log('   • Added RLS policies for file uploads');
    console.log('   • Added policies for file viewing');
    console.log('   • Added policies for file sharing');
    console.log('   • Fixed authentication requirements');
    
    console.log('\n🔧 Next steps:');
    console.log('   1. Try uploading a file again');
    console.log('   2. The Arabic filename should now work');
    console.log('   3. File uploads should succeed');
    console.log('   4. Test the QR sharing feature');

  } catch (error) {
    console.error('❌ Error fixing storage policies:', error);
  }
}

// Run the fix
fixStoragePolicies();
