#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Strapi for BDB Data Management System...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 Creating .env file from env.example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created successfully!');
  } else {
    console.log('❌ env.example file not found. Please create a .env file manually.');
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists');
}

// Check if Strapi backend exists
const strapiPath = path.join(__dirname, '..', 'strapi-backend');

if (!fs.existsSync(strapiPath)) {
  console.log('❌ Strapi backend not found. Please run the Strapi setup first.');
  console.log('   Run: npx create-strapi-app@latest strapi-backend --quickstart');
  process.exit(1);
} else {
  console.log('✅ Strapi backend found');
}

// Check if node_modules exists in Strapi backend
const strapiNodeModules = path.join(strapiPath, 'node_modules');

if (!fs.existsSync(strapiNodeModules)) {
  console.log('📦 Installing Strapi dependencies...');
  const { execSync } = require('child_process');
  
  try {
    execSync('npm install', { 
      cwd: strapiPath, 
      stdio: 'inherit' 
    });
    console.log('✅ Strapi dependencies installed successfully!');
  } catch (error) {
    console.log('❌ Error installing Strapi dependencies:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ Strapi dependencies already installed');
}

console.log('\n🎉 Strapi setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Start Strapi backend: cd ../strapi-backend && npm run develop');
console.log('2. Open http://localhost:1337/admin and create your admin user');
console.log('3. Configure content types and permissions in the admin panel');
console.log('4. Update your .env file with the Strapi API token');
console.log('5. Start your React frontend: npm run dev');
console.log('\n📚 For detailed instructions, see STRAPI_MIGRATION_GUIDE.md');
