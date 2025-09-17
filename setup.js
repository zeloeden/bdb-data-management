#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Data Management System Setup');
console.log('================================\n');

// Check if .env exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from env.example');
  } else {
    // Create basic .env file
    const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
`;
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file');
  }
  console.log('⚠️  Please update .env with your Supabase credentials\n');
} else {
  console.log('✅ .env file already exists\n');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  const { execSync } = require('child_process');
  try {
    execSync('pnpm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed\n');
  } catch (error) {
    console.log('❌ Failed to install dependencies. Please run: pnpm install\n');
  }
} else {
  console.log('✅ Dependencies already installed\n');
}

console.log('📋 Next Steps:');
console.log('1. Set up your Supabase project at https://supabase.com');
console.log('2. Update .env with your Supabase credentials');
console.log('3. Run the database schema from database-schema.sql in Supabase SQL Editor');
console.log('4. Create a "files" bucket in Supabase Storage');
console.log('5. Run: pnpm run dev');
console.log('\n🎉 Setup complete! Happy coding!');
