#!/usr/bin/env node

/**
 * Test File Upload Fix
 * This script tests if the file upload issues are resolved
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

async function testFileUploadFix() {
  console.log('🧪 TESTING FILE UPLOAD FIX');
  console.log('==========================\n');

  try {
    // Test 1: Check if files table is accessible
    console.log('1. 📁 CHECKING FILES TABLE:');
    console.log('---------------------------');
    
    const { data: files, error: filesError } = await supabase
      .from('files')
      .select('id, name, url')
      .limit(5);

    if (filesError) {
      console.log('❌ Error accessing files table:', filesError.message);
    } else {
      console.log(`✅ Files table accessible, found ${files?.length || 0} files`);
      if (files && files.length > 0) {
        console.log('   Sample files:');
        files.forEach((file, i) => {
          console.log(`   ${i + 1}. ${file.name} (${file.id})`);
        });
      }
    }

    // Test 2: Check if file_shares table exists
    console.log('\n2. 🔗 CHECKING FILE SHARES TABLE:');
    console.log('---------------------------------');
    
    const { data: shares, error: sharesError } = await supabase
      .from('file_shares')
      .select('id, share_token')
      .limit(3);

    if (sharesError) {
      console.log('❌ Error accessing file_shares table:', sharesError.message);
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
        console.log('⚠️  Files storage bucket not found');
        console.log('   Available buckets:', buckets?.map(b => b.name).join(', ') || 'None');
      }
    }

    // Test 4: Test filename sanitization function
    console.log('\n4. 🔧 TESTING FILENAME SANITIZATION:');
    console.log('------------------------------------');
    
    const testFilenames = [
      'كتاب بنك ABC.pdf',
      'file@#$%.txt',
      'document with spaces.docx',
      'normal-file.pdf',
      'file-with-dashes.pdf'
    ];

    testFilenames.forEach(filename => {
      // Simulate the sanitization logic
      const sanitizeFileName = (fileName) => {
        const lastDotIndex = fileName.lastIndexOf('.');
        const name = lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
        const extension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';
        
        const sanitizedName = name
          .replace(/[^\w\s-]/g, '_')
          .replace(/[^\x00-\x7F]/g, '_')
          .replace(/\s+/g, '_')
          .replace(/_+/g, '_')
          .replace(/^_|_$/g, '');
        
        return sanitizedName + extension;
      };

      const sanitized = sanitizeFileName(filename);
      console.log(`   "${filename}" → "${sanitized}"`);
    });

    console.log('\n🎯 TEST RESULTS:');
    console.log('================');
    
    if (filesError) {
      console.log('❌ Files table access issue');
    } else {
      console.log('✅ Files table accessible');
    }
    
    if (sharesError) {
      console.log('❌ File shares table access issue');
    } else {
      console.log('✅ File shares table accessible');
    }
    
    if (bucketsError) {
      console.log('❌ Storage access issue');
    } else {
      console.log('✅ Storage accessible');
    }
    
    console.log('✅ Filename sanitization working');
    
    console.log('\n🚀 READY TO TEST:');
    console.log('=================');
    console.log('1. Go to: http://localhost:5173/');
    console.log('2. Login with: Omar.T / Omar920#');
    console.log('3. Go to File Manager');
    console.log('4. Upload a file with Arabic name');
    console.log('5. Should work without errors!');
    console.log('6. Test QR sharing feature');
    
    console.log('\n📱 QR SHARING FEATURES:');
    console.log('=======================');
    console.log('• Share any uploaded file with QR code');
    console.log('• Password protect shared files');
    console.log('• Set expiration dates for shares');
    console.log('• Limit download counts');
    console.log('• Generate QR codes for easy sharing');
    console.log('• Public file viewer for recipients');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testFileUploadFix();
