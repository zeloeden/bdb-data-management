#!/usr/bin/env node

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://lomkgiopxwryaqdyciva.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';

console.log('🔍 DEBUGGING LOADING ISSUE...');

async function debugLoading() {
  try {
    const supabase = createClient(supabaseUrl, anonKey);

    console.log('1. Testing basic connection...');
    
    // Test basic connection
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    console.log('Session check:', sessionError ? 'ERROR: ' + sessionError.message : 'OK');
    
    // Test if we can access sections table (this is what the app tries to load first)
    console.log('2. Testing sections table access...');
    const { data: sections, error: sectionsError } = await supabase
      .from('sections')
      .select('*')
      .limit(1);
    
    if (sectionsError) {
      console.log('❌ SECTIONS ERROR:', sectionsError.message);
      console.log('This is likely why the app is stuck loading!');
      
      // Check if tables exist
      console.log('3. Checking if tables exist...');
      const { data: tables, error: tablesError } = await supabase
        .rpc('exec_sql', { sql: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';" });
      
      if (tablesError) {
        console.log('❌ Cannot check tables:', tablesError.message);
        console.log('\n🚨 PROBLEM: Database tables are not created!');
        console.log('SOLUTION: You need to run the SQL in Supabase dashboard manually.');
      }
    } else {
      console.log('✅ Sections accessible:', sections?.length || 0);
    }

    // Test user profile access
    if (session?.user) {
      console.log('4. Testing user profile access...');
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      if (profileError) {
        console.log('❌ USER PROFILE ERROR:', profileError.message);
        console.log('This could cause loading issues!');
      } else {
        console.log('✅ User profile accessible');
      }
    }

  } catch (error) {
    console.error('❌ DEBUG ERROR:', error.message);
  }
}

debugLoading();
