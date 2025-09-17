#!/usr/bin/env node

import { Client, Databases, Storage, ID } from 'appwrite';
import fs from 'fs';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Simple Appwrite Setup');
console.log('========================\n');

async function simpleSetup() {
  try {
    console.log('📋 Please provide your Appwrite configuration:');
    
    const endpoint = await question('Appwrite Endpoint (default: https://cloud.appwrite.io/v1): ') || 'https://cloud.appwrite.io/v1';
    const projectId = await question('Project ID: ');
    const databaseId = await question('Database ID (default: data-management): ') || 'data-management';
    const bucketId = await question('Bucket ID (default: files): ') || 'files';
    
    if (!projectId) {
      console.log('❌ Project ID is required!');
      process.exit(1);
    }

    // Create .env file
    const envContent = `# Appwrite Configuration
VITE_APPWRITE_ENDPOINT=${endpoint}
VITE_APPWRITE_PROJECT_ID=${projectId}
VITE_APPWRITE_DATABASE_ID=${databaseId}
VITE_APPWRITE_BUCKET_ID=${bucketId}

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
`;

    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file');

    console.log('\n📋 Manual Setup Required:');
    console.log('==========================');
    console.log('1. Go to: https://cloud.appwrite.io');
    console.log('2. Select your project');
    console.log('3. Create database: "data-management"');
    console.log('4. Create these collections:');
    console.log('   - users');
    console.log('   - sections');
    console.log('   - account_records');
    console.log('   - files');
    console.log('   - user_activity');
    console.log('5. Create storage bucket: "files"');
    console.log('6. Enable authentication (email/password)');
    console.log('7. Set permissions for each collection');
    
    console.log('\n📖 Detailed instructions:');
    console.log('Open QUICK_SETUP.md for step-by-step guide');
    
    console.log('\n🎉 Environment configured!');
    console.log('Run: pnpm dev to start your application');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

simpleSetup();

