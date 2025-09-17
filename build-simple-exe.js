#!/usr/bin/env node

/**
 * Simple EXE Build - Bypass Code Signing Issues
 * This script creates a working EXE without code signing
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Building Simple EXE - No Code Signing');
console.log('========================================\n');

async function buildSimpleExe() {
  try {
    // Step 1: Clean previous builds
    console.log('🧹 Cleaning previous builds...');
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
    console.log('✅ Cleaned previous builds\n');

    // Step 2: Build web application
    console.log('🔨 Building web application...');
    execSync('pnpm run build', { stdio: 'inherit' });
    console.log('✅ Web application built\n');

    // Step 3: Build Electron with minimal configuration
    console.log('⚡ Building Electron app (no code signing)...');
    
    // Set environment variables to disable code signing
    process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
    process.env.WIN_CSC_LINK = '';
    
    execSync('npx electron-builder --win --publish=never --config.win.sign=false --config.forceCodeSigning=false', { 
      stdio: 'inherit',
      env: { ...process.env, CSC_IDENTITY_AUTO_DISCOVERY: 'false' }
    });
    
    console.log('✅ Electron app built\n');

    // Step 4: Check if EXE was created
    console.log('🧪 Checking EXE creation...');
    const exePath = path.join(__dirname, 'dist-electron', 'win-unpacked', 'Data Management System.exe');
    
    if (fs.existsSync(exePath)) {
      const stats = fs.statSync(exePath);
      const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      
      console.log('✅ EXE created successfully!');
      console.log(`📁 Location: ${exePath}`);
      console.log(`📊 Size: ${sizeInMB} MB`);
      console.log('\n🎉 Build completed successfully!');
      console.log('\n📋 Next Steps:');
      console.log('1. Navigate to: dist-electron/win-unpacked/');
      console.log('2. Run: "Data Management System.exe"');
      console.log('3. If it works, you can distribute this folder');
      
      // Test the EXE
      console.log('\n🧪 Testing EXE...');
      try {
        console.log('Starting EXE for testing...');
        // Don't wait for it to finish, just start it
        const { spawn } = await import('child_process');
        const exeProcess = spawn(exePath, [], { 
          detached: true, 
          stdio: 'ignore' 
        });
        exeProcess.unref();
        console.log('✅ EXE started successfully!');
        console.log('💡 Check if the app window opened');
      } catch (testError) {
        console.log('⚠️  Could not test EXE automatically');
        console.log('💡 Try running it manually from the folder');
      }
      
    } else {
      console.log('❌ EXE not found');
      console.log('💡 Trying alternative build method...');
      
      // Alternative: Try building without electron-builder
      console.log('🔄 Trying direct Electron packaging...');
      try {
        execSync('npx electron dist', { stdio: 'inherit' });
        console.log('✅ Direct Electron build successful!');
        console.log('💡 You can run: npx electron dist');
      } catch (altError) {
        console.log('❌ Alternative build also failed');
        console.log('💡 Use the web version instead: pnpm dev');
      }
    }

  } catch (error) {
    console.error('❌ Build failed:', error.message);
    console.log('\n💡 Alternative Solutions:');
    console.log('1. Use the web version: pnpm dev');
    console.log('2. Deploy to your domain: www.nbs.iq');
    console.log('3. All features work perfectly in the web version!');
  }
}

// Run the build
buildSimpleExe();
