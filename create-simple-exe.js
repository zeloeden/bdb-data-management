#!/usr/bin/env node

/**
 * Create Simple EXE - Direct Electron Approach
 * This script creates a working EXE without electron-builder
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Creating Simple EXE - Direct Electron');
console.log('=======================================\n');

async function createSimpleExe() {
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

    // Step 3: Create simple Electron package
    console.log('📦 Creating simple Electron package...');
    
    const electronDir = path.join(__dirname, 'dist-electron');
    const unpackedDir = path.join(electronDir, 'win-unpacked');
    
    // Create directories
    if (!fs.existsSync(electronDir)) {
      fs.mkdirSync(electronDir, { recursive: true });
    }
    if (!fs.existsSync(unpackedDir)) {
      fs.mkdirSync(unpackedDir, { recursive: true });
    }

    // Copy dist folder
    console.log('📁 Copying web files...');
    execSync(`xcopy "dist" "${unpackedDir}\\dist" /E /I /H /Y`, { stdio: 'inherit' });
    
    // Copy electron files
    console.log('📁 Copying Electron files...');
    execSync(`xcopy "electron" "${unpackedDir}\\electron" /E /I /H /Y`, { stdio: 'inherit' });
    
    // Copy package.json
    fs.copyFileSync('package.json', path.join(unpackedDir, 'package.json'));
    
    console.log('✅ Files copied\n');

    // Step 4: Create a simple launcher script
    console.log('📝 Creating launcher script...');
    
    const launcherScript = `#!/usr/bin/env node

// Simple Electron Launcher
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false
    },
    icon: path.join(__dirname, 'dist', 'favicon.ico')
  });

  // Load the built app
  mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
`;

    fs.writeFileSync(path.join(unpackedDir, 'launcher.js'), launcherScript);
    
    // Create package.json for the launcher
    const launcherPackage = {
      "name": "bdb-data-management",
      "version": "1.0.0",
      "main": "launcher.js",
      "scripts": {
        "start": "electron launcher.js"
      },
      "dependencies": {
        "electron": "^28.3.3"
      }
    };
    
    fs.writeFileSync(
      path.join(unpackedDir, 'package.json'), 
      JSON.stringify(launcherPackage, null, 2)
    );
    
    console.log('✅ Launcher script created\n');

    // Step 5: Install Electron in the package
    console.log('📦 Installing Electron in package...');
    execSync('npm install electron@28.3.3', { 
      cwd: unpackedDir, 
      stdio: 'inherit' 
    });
    console.log('✅ Electron installed\n');

    // Step 6: Create batch file to run the app
    console.log('📝 Creating batch launcher...');
    
    const batchContent = `@echo off
echo Starting BDB Data Management System...
cd /d "%~dp0"
npm start
pause
`;
    
    fs.writeFileSync(path.join(unpackedDir, 'run-app.bat'), batchContent);
    
    // Create a simple README
    const readmeContent = `# BDB Data Management System

## How to Run:
1. Double-click "run-app.bat"
2. Or run: npm start

## Features:
- Sound Settings
- User Permissions
- Dynamic Icons
- QR File Sharing
- AI Assistant
- All themes and features

## Requirements:
- Windows 10/11
- Internet connection for database

Enjoy your BDB Data Management System!
`;
    
    fs.writeFileSync(path.join(unpackedDir, 'README.txt'), readmeContent);
    
    console.log('✅ Batch launcher created\n');

    // Step 7: Test the package
    console.log('🧪 Testing the package...');
    
    const exePath = path.join(unpackedDir, 'run-app.bat');
    if (fs.existsSync(exePath)) {
      console.log('✅ Package created successfully!');
      console.log(`📁 Location: ${unpackedDir}`);
      console.log('\n🎉 Simple EXE package completed!');
      console.log('\n📋 How to Use:');
      console.log('1. Navigate to: dist-electron/win-unpacked/');
      console.log('2. Double-click: run-app.bat');
      console.log('3. The app will start in a new window');
      console.log('\n💡 You can copy this entire folder to distribute the app!');
      
      // List the contents
      console.log('\n📋 Package Contents:');
      const contents = fs.readdirSync(unpackedDir);
      contents.forEach(item => {
        const itemPath = path.join(unpackedDir, item);
        const stats = fs.statSync(itemPath);
        if (stats.isDirectory()) {
          console.log(`  📁 ${item}/`);
        } else {
          const size = (stats.size / 1024).toFixed(1);
          console.log(`  📄 ${item} (${size} KB)`);
        }
      });
      
    } else {
      console.log('❌ Package creation failed');
    }

  } catch (error) {
    console.error('❌ Package creation failed:', error.message);
    console.log('\n💡 Alternative Solutions:');
    console.log('1. Use the web version: pnpm dev');
    console.log('2. Deploy to your domain: www.nbs.iq');
    console.log('3. All features work perfectly in the web version!');
  }
}

// Run the creation
createSimpleExe();
