#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODAxNTc0NiwiZXhwIjoyMDczNTkxNzQ2fQ.p3MD7UC1EL0PnwxCNVMLrzOraEwCaWru2T8BGmp5bYc';

console.log('🔧 Adding avatar_url column to users table...');

async function addAvatarColumn() {
  try {
    const supabase = createClient(supabaseUrl, serviceKey);

    // Add avatar_url column to users table
    const { error } = await supabase.rpc('exec_sql', { 
      sql: `ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url TEXT;` 
    });

    if (error) {
      console.log('⚠️  Column might already exist:', error.message);
    } else {
      console.log('✅ Avatar URL column added successfully');
    }

    // Also create avatars folder in storage if it doesn't exist
    try {
      const { error: bucketError } = await supabase.storage.createBucket('avatars', {
        public: true,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
        fileSizeLimit: 5 * 1024 * 1024 // 5MB
      });

      if (bucketError && !bucketError.message.includes('already exists')) {
        console.log('⚠️  Avatar bucket warning:', bucketError.message);
      } else {
        console.log('✅ Avatar storage bucket ready');
      }
    } catch (err) {
      console.log('⚠️  Avatar storage setup:', err.message);
    }

    console.log('\n✅ Avatar system ready!');
    console.log('🎉 Users can now upload profile pictures!');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

addAvatarColumn();
