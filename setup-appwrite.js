#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Appwrite Data Management System Setup');
console.log('========================================\n');

async function setupAppwrite() {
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
    console.log('1. Go to your Appwrite console: https://cloud.appwrite.io');
    console.log('2. Create a new project or use existing one');
    console.log('3. Set up the database using the schema in appwrite-schema.json');
    console.log('4. Create a storage bucket named "files"');
    console.log('5. Configure authentication (email/password)');
    console.log('6. Set up permissions for your collections');
    console.log('7. Run: pnpm run dev');
    
    console.log('\n🔧 Database Setup:');
    console.log('- Import the collections from appwrite-schema.json');
    console.log('- Set up indexes for search functionality');
    console.log('- Configure permissions for each collection');
    
    console.log('\n🔒 Security Setup:');
    console.log('- Enable authentication in Appwrite console');
    console.log('- Set up collection permissions');
    console.log('- Configure storage bucket permissions');
    
    console.log('\n🎉 Setup complete! Happy coding!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

setupAppwrite();
