#!/usr/bin/env node

/**
 * Test Share Token
 * This script tests if a specific share token exists and works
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

async function testShareToken() {
  console.log('🧪 TESTING SHARE TOKEN');
  console.log('======================\n');

  const shareToken = 'ca860079c3c42279d79721bc4e6564472791ef03208f1b7033bd2602742967f9';

  try {
    // Test 1: Check if share token exists in database
    console.log('1. 🔍 CHECKING SHARE TOKEN IN DATABASE:');
    console.log('---------------------------------------');
    
    const { data: shares, error: sharesError } = await supabase
      .from('file_shares')
      .select('*')
      .eq('share_token', shareToken);

    if (sharesError) {
      console.log('❌ Error accessing file_shares table:', sharesError.message);
    } else {
      console.log(`✅ Found ${shares?.length || 0} shares with this token`);
      if (shares && shares.length > 0) {
        console.log('   Share details:');
        shares.forEach((share, i) => {
          console.log(`   ${i + 1}. ID: ${share.id}`);
          console.log(`      File ID: ${share.file_id}`);
          console.log(`      Token: ${share.share_token}`);
          console.log(`      Active: ${share.is_active}`);
          console.log(`      Expires: ${share.expires_at || 'Never'}`);
          console.log(`      Downloads: ${share.download_count}/${share.max_downloads || 'Unlimited'}`);
        });
      } else {
        console.log('❌ No share found with this token');
        console.log('\n🔧 POSSIBLE CAUSES:');
        console.log('1. Share was not created successfully');
        console.log('2. Share was deactivated');
        console.log('3. Share has expired');
        console.log('4. Token is incorrect');
      }
    }

    // Test 2: Check if get_share_by_token function works
    console.log('\n2. 🔧 TESTING GET_SHARE_BY_TOKEN FUNCTION:');
    console.log('-------------------------------------------');
    
    try {
      const { data, error } = await supabase
        .rpc('get_share_by_token', { p_token: shareToken });

      if (error) {
        console.log('❌ Error calling get_share_by_token:', error.message);
      } else {
        console.log(`✅ Function call successful, found ${data?.length || 0} results`);
        if (data && data.length > 0) {
          console.log('   Share data:');
          data.forEach((share, i) => {
            console.log(`   ${i + 1}. File: ${share.file_name}`);
            console.log(`      Size: ${share.file_size} bytes`);
            console.log(`      Type: ${share.file_type}`);
            console.log(`      URL: ${share.file_url}`);
            console.log(`      Has Password: ${share.has_password}`);
          });
        } else {
          console.log('❌ No share data returned by function');
        }
      }
    } catch (err) {
      console.log('❌ Error testing function:', err.message);
    }

    // Test 3: Check if there are any files in the database
    console.log('\n3. 📁 CHECKING FILES IN DATABASE:');
    console.log('----------------------------------');
    
    const { data: files, error: filesError } = await supabase
      .from('files')
      .select('*')
      .limit(5);

    if (filesError) {
      console.log('❌ Error accessing files table:', filesError.message);
    } else {
      console.log(`✅ Found ${files?.length || 0} files in database`);
      if (files && files.length > 0) {
        console.log('   Sample files:');
        files.forEach((file, i) => {
          console.log(`   ${i + 1}. ${file.name} (${file.id})`);
        });
      } else {
        console.log('❌ No files found in database');
        console.log('\n🔧 SOLUTION:');
        console.log('1. Upload a file first in your app');
        console.log('2. Then try to share it');
      }
    }

    console.log('\n🎯 DIAGNOSIS:');
    console.log('=============');
    
    if (sharesError) {
      console.log('❌ Database access issue');
    } else if (!shares || shares.length === 0) {
      console.log('❌ Share token not found - share was not created');
    } else if (!files || files.length === 0) {
      console.log('❌ No files in database - upload a file first');
    } else {
      console.log('✅ Database and functions working - check app routing');
    }

    console.log('\n🚀 NEXT STEPS:');
    console.log('==============');
    console.log('1. If no files: Upload a file in your app first');
    console.log('2. If no shares: Create a share for the file');
    console.log('3. If share exists: Check the share link in browser');
    console.log('4. Test with: http://localhost:5173/share/YOUR_TOKEN');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testShareToken();
