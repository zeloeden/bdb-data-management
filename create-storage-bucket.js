#!/usr/bin/env node

/**
 * Create Storage Bucket
 * This script creates the files storage bucket in Supabase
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

async function createStorageBucket() {
  console.log('🗄️ Creating Storage Bucket...\n');

  try {
    // Check if bucket already exists
    const { data: buckets, error: listError } = await supabase
      .storage
      .listBuckets();

    if (listError) {
      console.log('❌ Error listing buckets:', listError.message);
      return;
    }

    const filesBucket = buckets?.find(bucket => bucket.name === 'files');
    
    if (filesBucket) {
      console.log('✅ Files bucket already exists');
      console.log(`   Bucket: ${filesBucket.name} (${filesBucket.public ? 'Public' : 'Private'})`);
      return;
    }

    // Create the files bucket
    console.log('📦 Creating files bucket...');
    
    const { data, error } = await supabase
      .storage
      .createBucket('files', {
        public: true,
        allowedMimeTypes: ['*/*'], // Allow all file types
        fileSizeLimit: 50 * 1024 * 1024 // 50MB limit
      });

    if (error) {
      console.log('❌ Error creating bucket:', error.message);
      console.log('\n🔧 Manual Setup Required:');
      console.log('1. Go to Supabase Dashboard');
      console.log('2. Navigate to Storage');
      console.log('3. Click "New Bucket"');
      console.log('4. Name: files');
      console.log('5. Public: Yes');
      console.log('6. Click "Create bucket"');
    } else {
      console.log('✅ Files bucket created successfully!');
      console.log(`   Bucket: ${data.name} (${data.public ? 'Public' : 'Private'})`);
    }

  } catch (error) {
    console.error('❌ Error creating storage bucket:', error);
    console.log('\n🔧 Manual Setup Required:');
    console.log('1. Go to Supabase Dashboard');
    console.log('2. Navigate to Storage');
    console.log('3. Click "New Bucket"');
    console.log('4. Name: files');
    console.log('5. Public: Yes');
    console.log('6. Click "Create bucket"');
  }
}

// Run the script
createStorageBucket();
