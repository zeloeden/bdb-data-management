#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Supabase Setup Script');
console.log('========================================\n');

async function setupSupabase() {
  try {
    console.log('📋 Please provide your Supabase configuration:');
    
    const supabaseUrl = await question('Supabase URL: ') || 'https://lomkgiopxwryaqdyciva.supabase.co';
    const anonKey = await question('Supabase Anon Key: ') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvbWtnaW9weHdyeWFxZHljaXZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTU3NDYsImV4cCI6MjA3MzU5MTc0Nn0.eN_xCSx-y7UVcR5HSpGY9YNK3nm_QWRpo-M-swVcA2w';
    
    if (!supabaseUrl || !anonKey) {
      console.log('❌ Supabase URL and Anon Key are required!');
      process.exit(1);
    }

    // Create .env file
    const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${anonKey}

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
`;

    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file');

    // Check if node_modules exists
    const nodeModulesPath = path.join(__dirname, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
      console.log('\n📦 Installing dependencies...');
      const { execSync } = require('child_process');
      try {
        execSync('pnpm install', { stdio: 'inherit' });
        console.log('✅ Dependencies installed');
      } catch (error) {
        console.log('❌ Failed to install dependencies. Please run: pnpm install');
      }
    } else {
      console.log('✅ Dependencies already installed');
    }

    console.log('\n📋 Next Steps:');
    console.log('1. Go to your Supabase project: ' + supabaseUrl.replace('/rest/v1', ''));
    console.log('2. Go to SQL Editor and run the database schema from database-schema.sql');
    console.log('3. Enable Row Level Security on all tables');
    console.log('4. Set up authentication (email/password)');
    console.log('5. Create a storage bucket named "files"');
    console.log('6. Configure storage policies for file uploads');
    console.log('\n🎉 Setup complete! You can now run: pnpm dev');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Check if running as main module
if (require.main === module) {
  setupSupabase();
}

module.exports = { setupSupabase };
