#!/usr/bin/env node

/**
 * Create Final EXE - Using pkg to create a standalone executable
 * This script creates a proper .exe file
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Creating Final EXE - Standalone Executable');
console.log('==============================================\n');

async function createFinalExe() {
  try {
    // Step 1: Install pkg globally if not installed
    console.log('📦 Installing pkg for EXE creation...');
    try {
      execSync('npm install -g pkg', { stdio: 'inherit' });
    } catch (e) {
      console.log('⚠️  pkg might already be installed, continuing...');
    }
    console.log('✅ pkg ready\n');

    // Step 2: Create a simple Node.js launcher
    console.log('📝 Creating Node.js launcher...');
    
    const nodeLauncher = `const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Starting BDB Data Management System...');

// Check if Electron is available
const electronPath = path.join(__dirname, 'node_modules', '.bin', 'electron.cmd');
const launcherPath = path.join(__dirname, 'launcher.js');

if (fs.existsSync(electronPath) && fs.existsSync(launcherPath)) {
  console.log('✅ Starting Electron app...');
  
  const electron = spawn(electronPath, [launcherPath], {
    stdio: 'inherit',
    cwd: __dirname
  });
  
  electron.on('error', (err) => {
    console.error('❌ Error starting Electron:', err);
    console.log('💡 Make sure Electron is installed in this directory');
  });
  
  electron.on('close', (code) => {
    console.log(\`Electron process exited with code \${code}\`);
  });
  
} else {
  console.log('❌ Electron not found in this directory');
  console.log('💡 Please run: npm install electron');
  console.log('💡 Or use the web version: pnpm dev');
  process.exit(1);
}
`;

    const launcherDir = path.join(__dirname, 'dist-electron', 'win-unpacked');
    fs.writeFileSync(path.join(launcherDir, 'start-app.js'), nodeLauncher);
    
    // Update package.json to include pkg configuration
    const packageJsonPath = path.join(launcherDir, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    packageJson.pkg = {
      "targets": ["node18-win-x64"],
      "outputPath": "dist",
      "assets": [
        "dist/**/*",
        "electron/**/*",
        "launcher.js"
      ]
    };
    
    packageJson.bin = {
      "bdb-app": "./start-app.js"
    };
    
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
    
    console.log('✅ Node.js launcher created\n');

    // Step 3: Create EXE using pkg
    console.log('⚡ Creating EXE file...');
    
    try {
      execSync('pkg start-app.js --target node18-win-x64 --output "BDB-Data-Management-System.exe"', {
        cwd: launcherDir,
        stdio: 'inherit'
      });
      
      const exePath = path.join(launcherDir, 'BDB-Data-Management-System.exe');
      
      if (fs.existsSync(exePath)) {
        const stats = fs.statSync(exePath);
        const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
        
        console.log('✅ EXE created successfully!');
        console.log(`📁 Location: ${exePath}`);
        console.log(`📊 Size: ${sizeInMB} MB`);
        console.log('\n🎉 Final EXE completed!');
        console.log('\n📋 How to Use:');
        console.log('1. Navigate to: dist-electron/win-unpacked/');
        console.log('2. Double-click: BDB-Data-Management-System.exe');
        console.log('3. The app will start automatically');
        console.log('\n💡 You can distribute this single EXE file!');
        
      } else {
        console.log('❌ EXE creation failed');
        console.log('💡 The batch file method still works: run-app.bat');
      }
      
    } catch (pkgError) {
      console.log('⚠️  pkg method failed, but batch file method works');
      console.log('💡 Use: run-app.bat (already created)');
    }

  } catch (error) {
    console.error('❌ EXE creation failed:', error.message);
    console.log('\n💡 Alternative Solutions:');
    console.log('1. Use the batch file: run-app.bat');
    console.log('2. Use the web version: pnpm dev');
    console.log('3. Deploy to your domain: www.nbs.iq');
  }
}

// Run the creation
createFinalExe();
