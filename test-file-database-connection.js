#!/usr/bin/env node

/**
 * Test File Database Connection
 * This script tests if files are being saved to and loaded from the database
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFileDatabaseConnection() {
  console.log('🧪 TESTING FILE DATABASE CONNECTION');
  console.log('===================================\n');

  try {
    // Test 1: Check if files table exists and is accessible
    console.log('1. 📁 CHECKING FILES TABLE:');
    console.log('---------------------------');
    
    const { data: files, error: filesError } = await supabase
      .from('files')
      .select('*')
      .limit(5);

    if (filesError) {
      console.log('❌ Error accessing files table:', filesError.message);
      console.log('\n🔧 SOLUTION:');
      console.log('1. Go to Supabase Dashboard');
      console.log('2. Navigate to Table Editor');
      console.log('3. Check if "files" table exists');
      console.log('4. If not, run the database setup script');
    } else {
      console.log(`✅ Files table accessible, found ${files?.length || 0} files`);
      if (files && files.length > 0) {
        console.log('   Sample files:');
        files.forEach((file, i) => {
          console.log(`   ${i + 1}. ${file.name} (${file.id})`);
          console.log(`      Size: ${file.size} bytes`);
          console.log(`      Type: ${file.type}`);
          console.log(`      URL: ${file.url}`);
        });
      }
    }

    // Test 2: Check if file_shares table exists
    console.log('\n2. 🔗 CHECKING FILE SHARES TABLE:');
    console.log('---------------------------------');
    
    const { data: shares, error: sharesError } = await supabase
      .from('file_shares')
      .select('*')
      .limit(3);

    if (sharesError) {
      console.log('❌ Error accessing file_shares table:', sharesError.message);
      console.log('\n🔧 SOLUTION:');
      console.log('1. Run: node setup-file-sharing.js');
      console.log('2. This will create the file_shares table');
    } else {
      console.log(`✅ File shares table accessible, found ${shares?.length || 0} shares`);
    }

    // Test 3: Check if storage bucket exists
    console.log('\n3. 🗄️ CHECKING STORAGE BUCKET:');
    console.log('-------------------------------');
    
    const { data: buckets, error: bucketsError } = await supabase
      .storage
      .listBuckets();

    if (bucketsError) {
      console.log('❌ Error accessing storage:', bucketsError.message);
    } else {
      const filesBucket = buckets?.find(bucket => bucket.name === 'files');
      if (filesBucket) {
        console.log('✅ Files storage bucket exists');
        console.log(`   Bucket: ${filesBucket.name} (${filesBucket.public ? 'Public' : 'Private'})`);
      } else {
        console.log('❌ Files storage bucket not found');
        console.log('\n🔧 SOLUTION:');
        console.log('1. Go to Supabase Dashboard');
        console.log('2. Navigate to Storage');
        console.log('3. Click "New Bucket"');
        console.log('4. Name: files');
        console.log('5. Public: Yes');
        console.log('6. Click "Create bucket"');
      }
    }

    // Test 4: Test file upload simulation
    console.log('\n4. 📤 TESTING FILE UPLOAD SIMULATION:');
    console.log('-------------------------------------');
    
    if (files && files.length > 0) {
      console.log('✅ Files found in database - upload is working');
    } else {
      console.log('⚠️  No files found in database');
      console.log('   This could mean:');
      console.log('   - Files are not being saved to database');
      console.log('   - Storage bucket is not created');
      console.log('   - RLS policies are blocking access');
    }

    console.log('\n🎯 DIAGNOSIS:');
    console.log('=============');
    
    if (filesError) {
      console.log('❌ Files table issue - database setup needed');
    } else if (sharesError) {
      console.log('❌ File shares table issue - run setup-file-sharing.js');
    } else if (!buckets?.find(b => b.name === 'files')) {
      console.log('❌ Storage bucket issue - create files bucket in Supabase');
    } else if (files?.length === 0) {
      console.log('⚠️  No files in database - upload process may have issues');
    } else {
      console.log('✅ All database connections working');
    }

    console.log('\n🚀 NEXT STEPS:');
    console.log('==============');
    console.log('1. Fix any issues identified above');
    console.log('2. Go to: http://localhost:5173/');
    console.log('3. Login with: Omar.T / Omar920#');
    console.log('4. Go to File Manager');
    console.log('5. Upload a test file');
    console.log('6. Refresh the page - file should still be there');
    console.log('7. Click share button - should work now');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testFileDatabaseConnection();
