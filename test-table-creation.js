#!/usr/bin/env node

/**
 * Test Table Creation
 * This script tests if the file_shares table exists after manual creation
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

async function testTableCreation() {
  console.log('🧪 TESTING TABLE CREATION');
  console.log('=========================\n');

  try {
    // Test 1: Check if file_shares table exists
    console.log('1. 📁 CHECKING FILE_SHARES TABLE:');
    console.log('---------------------------------');
    
    const { data: shares, error: sharesError } = await supabase
      .from('file_shares')
      .select('*')
      .limit(1);

    if (sharesError) {
      console.log('❌ Error accessing file_shares table:', sharesError.message);
      console.log('\n🔧 SOLUTION:');
      console.log('1. Go to Supabase Dashboard');
      console.log('2. Navigate to SQL Editor');
      console.log('3. Copy and paste the contents of create-file-shares-table.sql');
      console.log('4. Execute the SQL');
      console.log('5. Run this test again');
    } else {
      console.log('✅ File shares table accessible!');
      console.log(`   Found ${shares?.length || 0} shares`);
    }

    // Test 2: Check if create_file_share function exists
    console.log('\n2. 🔧 CHECKING CREATE_FILE_SHARE FUNCTION:');
    console.log('------------------------------------------');
    
    try {
      const { data, error } = await supabase
        .rpc('create_file_share', {
          p_file_id: '00000000-0000-0000-0000-000000000000',
          p_expires_at: null,
          p_max_downloads: null,
          p_password: null
        });

      if (error) {
        if (error.message.includes('Could not find the function')) {
          console.log('❌ create_file_share function not found');
          console.log('\n🔧 SOLUTION:');
          console.log('1. Make sure you ran the create-file-shares-table.sql script');
          console.log('2. Check that all functions were created successfully');
        } else {
          console.log('✅ create_file_share function exists (test failed as expected)');
          console.log('   Error:', error.message);
        }
      } else {
        console.log('✅ create_file_share function exists');
      }
    } catch (err) {
      console.log('❌ Error testing function:', err.message);
    }

    // Test 3: Check if get_share_by_token function exists
    console.log('\n3. 🔍 CHECKING GET_SHARE_BY_TOKEN FUNCTION:');
    console.log('--------------------------------------------');
    
    try {
      const { data, error } = await supabase
        .rpc('get_share_by_token', {
          p_token: 'test-token'
        });

      if (error) {
        if (error.message.includes('Could not find the function')) {
          console.log('❌ get_share_by_token function not found');
        } else {
          console.log('✅ get_share_by_token function exists (test failed as expected)');
          console.log('   Error:', error.message);
        }
      } else {
        console.log('✅ get_share_by_token function exists');
      }
    } catch (err) {
      console.log('❌ Error testing function:', err.message);
    }

    console.log('\n🎯 DIAGNOSIS:');
    console.log('=============');
    
    if (sharesError) {
      console.log('❌ File shares table not created - run the SQL script');
    } else {
      console.log('✅ File shares table exists - ready for testing!');
    }

    console.log('\n🚀 NEXT STEPS:');
    console.log('==============');
    console.log('1. If table doesn\'t exist, run the SQL script in Supabase Dashboard');
    console.log('2. Go to: http://localhost:5173/');
    console.log('3. Login with: Omar.T / Omar920#');
    console.log('4. Go to File Manager');
    console.log('5. Upload a test file');
    console.log('6. Click share button - should work now!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testTableCreation();
