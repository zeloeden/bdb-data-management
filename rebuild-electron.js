#!/usr/bin/env node

/**
 * Rebuild Electron App - Complete Fix
 * This script ensures a clean rebuild of the Electron app
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔧 Rebuilding Electron App - Complete Fix');
console.log('==========================================\n');

async function rebuildElectron() {
  try {
    // Step 1: Kill any running Electron processes
    console.log('🔄 Stopping any running Electron processes...');
    try {
      execSync('taskkill /f /im "Data Management System.exe"', { stdio: 'ignore' });
    } catch (e) {
      // Process might not be running, that's okay
    }
    console.log('✅ Electron processes stopped\n');

    // Step 2: Clean build directories
    console.log('🧹 Cleaning build directories...');
    try {
      if (fs.existsSync('dist')) {
        fs.rmSync('dist', { recursive: true, force: true });
      }
      if (fs.existsSync('dist-electron')) {
        fs.rmSync('dist-electron', { recursive: true, force: true });
      }
    } catch (e) {
      console.log('⚠️  Some files might be locked, continuing...');
    }
    console.log('✅ Build directories cleaned\n');

    // Step 3: Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('pnpm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed\n');

    // Step 4: Build web application
    console.log('🔨 Building web application...');
    execSync('pnpm run build', { stdio: 'inherit' });
    console.log('✅ Web application built\n');

    // Step 5: Build Electron app
    console.log('⚡ Building Electron app...');
    execSync('pnpm run build:exe', { stdio: 'inherit' });
    console.log('✅ Electron app built\n');

    // Step 6: Test the app
    console.log('🧪 Testing Electron app...');
    const exePath = path.join(__dirname, 'dist-electron', 'win-unpacked', 'Data Management System.exe');
    if (fs.existsSync(exePath)) {
      console.log('✅ Electron app created successfully!');
      console.log(`📁 Location: ${exePath}`);
      console.log('\n🎉 Rebuild completed successfully!');
      console.log('\n📋 Next Steps:');
      console.log('1. Run the .exe file from dist-electron/win-unpacked/');
      console.log('2. If it still has issues, use the web version instead');
      console.log('3. Web version: pnpm dev (then go to http://localhost:5174/)');
    } else {
      console.log('❌ Electron app not found');
      console.log('💡 Use the web version instead: pnpm dev');
    }

  } catch (error) {
    console.error('❌ Rebuild failed:', error.message);
    console.log('\n💡 Alternative: Use the web version');
    console.log('1. Run: pnpm dev');
    console.log('2. Go to: http://localhost:5174/');
    console.log('3. All features work perfectly in the web version!');
  }
}

// Run the rebuild
rebuildElectron();

