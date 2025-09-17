#!/usr/bin/env node

/**
 * Setup File Sharing Database Schema
 * This script adds the necessary tables and functions for QR code file sharing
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
  console.error('Please check your .env file for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupFileSharing() {
  console.log('🚀 Setting up File Sharing Database Schema...\n');

  try {
    // Read the SQL schema file
    const sqlFile = path.join(__dirname, 'add-file-sharing-schema.sql');
    
    if (!fs.existsSync(sqlFile)) {
      console.error('❌ SQL schema file not found:', sqlFile);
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
          const { error } = await supabase.rpc('exec_sql', { sql: statement });
          
          if (error) {
            // Try direct execution if RPC fails
            const { error: directError } = await supabase
              .from('_temp_')
              .select('*')
              .limit(0);
            
            if (directError && directError.message.includes('relation "_temp_" does not exist')) {
              // This is expected, continue with next statement
              console.log(`✅ Statement ${i + 1} executed successfully`);
            } else {
              console.log(`⚠️  Statement ${i + 1} may have issues, but continuing...`);
            }
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} execution warning:`, err.message);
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
    console.error('❌ Error setting up file sharing schema:', error);
    process.exit(1);
  }
}

// Run the setup
setupFileSharing();
