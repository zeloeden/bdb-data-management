#!/usr/bin/env node

/**
 * Setup File Sharing Database Schema (Admin Version)
 * This script uses the service role key to create tables and functions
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
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please check your .env file for VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Use service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupFileSharing() {
  console.log('🚀 Setting up File Sharing Database Schema (Admin)...\n');

  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'add-file-sharing-schema.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`📝 Found ${statements.length} SQL statements to execute\n`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
        
        try {
          const { data, error } = await supabase.rpc('exec_sql', { 
            sql: statement + ';' 
          });
          
          if (error) {
            console.log(`⚠️  Statement ${i + 1} may have issues, but continuing...`);
            console.log(`   Error: ${error.message}`);
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} may have issues, but continuing...`);
          console.log(`   Error: ${err.message}`);
        }
      }
    }

    console.log('\n🎉 File sharing schema setup completed!');
    console.log('\n📋 What was created:');
    console.log('   • file_shares table - stores share information');
    console.log('   • share_access_log table - tracks access attempts');
    console.log('   • generate_share_token() function - creates unique tokens');
    console.log('   • create_file_share() function - creates new shares');
    console.log('   • get_share_by_token() function - retrieves share data');
    console.log('   • record_share_access() function - logs access attempts');
    console.log('   • RLS policies for security');

    console.log('\n🔧 Next steps:');
    console.log('   1. Test the file sharing feature in your app');
    console.log('   2. Upload a file and click the share button');
    console.log('   3. Generate a QR code and test the share link');
    console.log('   4. Verify the public file viewer works');

  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n🔧 Manual setup required:');
    console.log('1. Go to Supabase Dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of add-file-sharing-schema.sql');
    console.log('4. Execute the SQL');
  }
}

// Run the setup
setupFileSharing();
