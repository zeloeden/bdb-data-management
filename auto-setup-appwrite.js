#!/usr/bin/env node

import { Client, Databases, Storage, ID } from 'appwrite';
import fs from 'fs';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log('🚀 Automated Appwrite Database Setup');
console.log('====================================\n');

async function autoSetupAppwrite() {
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

    // Initialize Appwrite client
    const client = new Client();
    client.setEndpoint(endpoint).setProject(projectId);
    
    const databases = new Databases(client);
    const storage = new Storage(client);

    console.log('\n🔧 Creating database and collections...');

    // Create database
    try {
      await databases.create(databaseId, 'Data Management System');
      console.log('✅ Database created');
    } catch (error) {
      if (error.code === 409) {
        console.log('✅ Database already exists');
      } else {
        console.log(`⚠️  Warning: Could not create database: ${error.message}`);
        console.log('   You may need to create it manually in the Appwrite console');
      }
    }

    // Create collections
    const collections = [
      {
        id: 'users',
        name: 'Users',
        attributes: [
          { key: 'email', type: 'string', size: 255, required: true },
          { key: 'full_name', type: 'string', size: 255, required: true },
          { key: 'role', type: 'string', size: 50, required: true, default: 'viewer' },
          { key: 'is_active', type: 'boolean', required: true, default: true },
          { key: 'created_at', type: 'string', size: 255, required: true },
          { key: 'updated_at', type: 'string', size: 255, required: true },
          { key: 'last_login', type: 'string', size: 255, required: true }
        ]
      },
      {
        id: 'sections',
        name: 'Sections',
        attributes: [
          { key: 'name', type: 'string', size: 255, required: true },
          { key: 'description', type: 'string', size: 1000, required: false },
          { key: 'is_active', type: 'boolean', required: true, default: true },
          { key: 'created_at', type: 'string', size: 255, required: true }
        ]
      },
      {
        id: 'account_records',
        name: 'Account Records',
        attributes: [
          { key: 'section_id', type: 'string', size: 255, required: true },
          { key: 'data', type: 'string', size: 10000, required: true },
          { key: 'created_by', type: 'string', size: 255, required: true },
          { key: 'created_at', type: 'string', size: 255, required: true },
          { key: 'updated_at', type: 'string', size: 255, required: true }
        ]
      },
      {
        id: 'files',
        name: 'Files',
        attributes: [
          { key: 'name', type: 'string', size: 255, required: true },
          { key: 'type', type: 'string', size: 100, required: true },
          { key: 'size', type: 'integer', required: true },
          { key: 'uploaded_by', type: 'string', size: 255, required: true },
          { key: 'created_at', type: 'string', size: 255, required: true }
        ]
      },
      {
        id: 'user_activity',
        name: 'User Activity',
        attributes: [
          { key: 'user_id', type: 'string', size: 255, required: true },
          { key: 'action', type: 'string', size: 255, required: true },
          { key: 'section', type: 'string', size: 255, required: true },
          { key: 'details', type: 'string', size: 1000, required: true },
          { key: 'created_at', type: 'string', size: 255, required: true }
        ]
      }
    ];

    for (const collection of collections) {
      try {
        await databases.createCollection(databaseId, collection.id, collection.name);
        console.log(`✅ Collection '${collection.name}' created`);
        
        // Add attributes
        for (const attr of collection.attributes) {
          try {
            if (attr.type === 'string') {
              await databases.createStringAttribute(
                databaseId, 
                collection.id, 
                attr.key, 
                attr.size, 
                attr.required, 
                attr.default
              );
            } else if (attr.type === 'boolean') {
              await databases.createBooleanAttribute(
                databaseId, 
                collection.id, 
                attr.key, 
                attr.required, 
                attr.default
              );
            } else if (attr.type === 'integer') {
              await databases.createIntegerAttribute(
                databaseId, 
                collection.id, 
                attr.key, 
                attr.required, 
                attr.default
              );
            }
            console.log(`  ✅ Attribute '${attr.key}' added`);
          } catch (attrError) {
            if (attrError.code === 409) {
              console.log(`  ✅ Attribute '${attr.key}' already exists`);
            } else {
              console.log(`  ⚠️  Warning: Could not add attribute '${attr.key}': ${attrError.message}`);
            }
          }
        }
      } catch (error) {
        if (error.code === 409) {
          console.log(`✅ Collection '${collection.name}' already exists`);
        } else {
          console.log(`❌ Error creating collection '${collection.name}': ${error.message}`);
        }
      }
    }

    // Create storage bucket
    try {
      await storage.createBucket(bucketId, 'Files', 'file', 10 * 1024 * 1024, true, ['*']);
      console.log('✅ Storage bucket created');
    } catch (error) {
      if (error.code === 409) {
        console.log('✅ Storage bucket already exists');
      } else {
        console.log(`❌ Error creating storage bucket: ${error.message}`);
      }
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

    console.log('\n🎉 Database setup complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Go to your Appwrite console: https://cloud.appwrite.io');
    console.log('2. Enable authentication (email/password) in your project');
    console.log('3. Set up collection permissions (allow authenticated users)');
    console.log('4. Run: pnpm dev');
    console.log('5. Open http://localhost:5174 and create your first account!');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.log('\n💡 Make sure you have:');
    console.log('- Valid Appwrite Project ID');
    console.log('- Proper permissions in your Appwrite project');
    console.log('- Internet connection');
  } finally {
    rl.close();
  }
}

autoSetupAppwrite();
