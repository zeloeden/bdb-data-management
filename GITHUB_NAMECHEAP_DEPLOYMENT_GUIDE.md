# 🚀 GITHUB + NAMECHEAP DEPLOYMENT GUIDE

## 📋 **Complete Step-by-Step Guide**

### **Step 1: Create GitHub Repository**

#### **1.1 Create New Repository on GitHub**
1. **Go to:** [https://github.com](https://github.com)
2. **Click:** "New" or "+" → "New repository"
3. **Repository name:** `bdb-data-management-system` (or your preferred name)
4. **Description:** "BDB Data Management System - Complete data management with QR sharing"
5. **Visibility:** Private (recommended) or Public
6. **Initialize:** ✅ Add README file
7. **Click:** "Create repository"

#### **1.2 Connect Local Project to GitHub**
```bash
# Navigate to your project directory
cd "C:\Users\spn\Desktop\BDB Software\shadcn-ui"

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: BDB Data Management System with QR sharing"

# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/bdb-data-management-system.git

# Push to GitHub
git push -u origin main
```

### **Step 2: Prepare Project for Deployment**

#### **2.1 Create .gitignore File**
Create `.gitignore` in your project root:
```gitignore
# Dependencies
node_modules/
.pnpm-store/

# Build outputs
dist/
dist-electron/

# Environment variables
.env
.env.local
.env.production

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS files
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# parcel-bundler cache (https://parceljs.org/)
.cache
.parcel-cache

# next.js build output
.next

# nuxt.js build output
.nuxt

# vuepress build output
.vuepress/dist

# Serverless directories
.serverless

# FuseBox cache
.fusebox/

# DynamoDB Local files
.dynamodb/

# TernJS port file
.tern-port
```

#### **2.2 Update Package.json**
Make sure your `package.json` has the correct repository info:
```json
{
  "name": "bdb-data-management-system",
  "version": "1.0.0",
  "description": "BDB Data Management System - Complete data management with QR sharing",
  "author": "BDB Software",
  "repository": {
    "type": "git",
    "url": "https://github.com/YOUR_USERNAME/bdb-data-management-system.git"
  },
  "homepage": "https://www.nbs.iq",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### **Step 3: Deploy to Namecheap Hosting**

#### **3.1 Build Your Project**
```bash
# Build for production
npm run build

# This creates a 'dist' folder with all files ready for deployment
```

#### **3.2 Upload to Namecheap**

##### **Method 1: cPanel File Manager (Recommended)**
1. **Login to Namecheap cPanel**
   - Go to [https://cpanel.namescheap.com](https://cpanel.namescheap.com)
   - Enter your domain credentials

2. **Open File Manager**
   - Find "File Manager" in cPanel
   - Click to open

3. **Navigate to Website Root**
   - Go to `public_html` folder
   - This is where your website files go

4. **Upload Files**
   - Upload ALL files from your `dist` folder:
     - `index.html`
     - `favicon.svg`
     - `robots.txt`
     - `assets/` folder (with CSS and JS files)

5. **Set Permissions (if needed)**
   - Right-click on files
   - Set permissions to 644 for files, 755 for folders

##### **Method 2: FTP Upload**
1. **Get FTP Credentials**
   - In cPanel, find "FTP Accounts"
   - Note down: Host, Username, Password

2. **Use FTP Client**
   - Download FileZilla (free) or WinSCP
   - Connect using your FTP credentials
   - Upload all files from `dist` folder to `public_html`

##### **Method 3: Git Deployment (Advanced)**
1. **Enable Git in cPanel**
   - Find "Git Version Control" in cPanel
   - Create new repository
   - Clone your GitHub repository

2. **Set up Auto-Deploy**
   - Create deployment script
   - Automatically pulls from GitHub and builds

### **Step 4: Configure Domain and SSL**

#### **4.1 Point Domain to Namecheap**
1. **Update DNS Settings**
   - Go to your domain registrar
   - Update nameservers to Namecheap:
     - `dns1.registrar-servers.com`
     - `dns2.registrar-servers.com`

2. **Wait for Propagation**
   - DNS changes can take 24-48 hours
   - Check with: [https://whatsmydns.net](https://whatsmydns.net)

#### **4.2 Enable SSL Certificate**
1. **In Namecheap cPanel**
   - Find "SSL/TLS" section
   - Enable "Let's Encrypt" (free SSL)
   - Or install your own SSL certificate

2. **Force HTTPS**
   - Add redirect from HTTP to HTTPS
   - Update your app to use HTTPS URLs

### **Step 5: Test Your Deployment**

#### **5.1 Test Your Website**
1. **Visit:** `https://www.nbs.iq`
2. **Test Features:**
   - Login with: Omar.T / Omar920#
   - Upload a file
   - Create a share with QR code
   - Test QR code scanning

#### **5.2 Test QR Code Sharing**
1. **Create a share** in your app
2. **Copy the share link** (should be `https://www.nbs.iq/share/...`)
3. **Test in new browser** or mobile device
4. **Verify QR code** works globally

### **Step 6: Set Up Continuous Deployment (Optional)**

#### **6.1 GitHub Actions (Automated Deployment)**
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Namecheap

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      
    - name: Build project
      run: npm run build
      
    - name: Deploy to Namecheap
      uses: SamKirkland/FTP-Deploy-Action@4.0.0
      with:
        server: ${{ secrets.FTP_SERVER }}
        username: ${{ secrets.FTP_USERNAME }}
        password: ${{ secrets.FTP_PASSWORD }}
        local-dir: ./dist/
        server-dir: /public_html/
```

#### **6.2 Add Secrets to GitHub**
1. **Go to:** Repository → Settings → Secrets
2. **Add:**
   - `FTP_SERVER`: Your Namecheap FTP server
   - `FTP_USERNAME`: Your FTP username
   - `FTP_PASSWORD`: Your FTP password

### **Step 7: Maintenance and Updates**

#### **7.1 Update Your App**
```bash
# Make changes to your code
# Test locally with: npm run dev

# Build for production
npm run build

# Commit and push to GitHub
git add .
git commit -m "Update: Add new features"
git push origin main

# If using GitHub Actions, deployment is automatic
# Otherwise, manually upload new dist/ files to Namecheap
```

#### **7.2 Backup Your Data**
1. **Database Backup**
   - Export from Supabase dashboard
   - Download regularly

2. **File Backup**
   - Download files from Namecheap
   - Keep local backups

### **🎯 Your Complete Setup:**

```
GitHub Repository: https://github.com/YOUR_USERNAME/bdb-data-management-system
Live Website: https://www.nbs.iq
Backend: Supabase (database, auth, storage)
QR Sharing: Global access from anywhere
```

### **✅ What You'll Have:**
- ✅ **Professional GitHub repository**
- ✅ **Live website** at www.nbs.iq
- ✅ **Global QR code sharing**
- ✅ **Secure HTTPS** with SSL
- ✅ **Automated deployment** (optional)
- ✅ **Version control** and backup

### **🚀 Ready to Deploy!**

**Follow these steps and your BDB Data Management System will be live on the internet with global QR sharing!** 🌍📱✨

**Need help with any step? Let me know!** 🎯
