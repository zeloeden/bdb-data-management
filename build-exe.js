#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Building Data Management System Executable');
console.log('==============================================\n');

async function buildExecutable() {
  try {
    // Step 1: Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('pnpm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed\n');

    // Step 2: Build the web application
    console.log('🔨 Building web application...');
    execSync('pnpm run build', { stdio: 'inherit' });
    console.log('✅ Web application built\n');

    // Step 3: Create build directory structure
    console.log('📁 Creating build structure...');
    const buildDir = path.join(__dirname, 'build');
    if (!fs.existsSync(buildDir)) {
      fs.mkdirSync(buildDir, { recursive: true });
    }
    console.log('✅ Build structure created\n');

    // Step 4: Build Electron executable
    console.log('⚡ Building Electron executable...');
    execSync('pnpm run build:exe', { stdio: 'inherit' });
    console.log('✅ Electron executable built\n');

    // Step 5: Create installation package
    console.log('📦 Creating installation package...');
    const distDir = path.join(__dirname, 'dist-electron');
    if (fs.existsSync(distDir)) {
      console.log('✅ Installation package created in dist-electron/\n');
      
      // List created files
      const files = fs.readdirSync(distDir);
      console.log('📋 Created files:');
      files.forEach(file => {
        const filePath = path.join(distDir, file);
        const stats = fs.statSync(filePath);
        if (stats.isFile()) {
          const size = (stats.size / (1024 * 1024)).toFixed(2);
          console.log(`  - ${file} (${size} MB)`);
        }
      });
    }

    console.log('\n🎉 Build completed successfully!');
    console.log('\n📋 Next Steps:');
    console.log('1. Find your executable in the dist-electron/ folder');
    console.log('2. Run the .exe file to install the application');
    console.log('3. Configure your Appwrite database connection');
    console.log('4. Start using your Data Management System!');
    
    console.log('\n🔧 Database Connection:');
    console.log('1. Create an Appwrite project at https://cloud.appwrite.io');
    console.log('2. Set up your database using appwrite-schema.json');
    console.log('3. Update the .env file with your Appwrite credentials');
    console.log('4. The app will automatically connect to your database');

  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

buildExecutable();
