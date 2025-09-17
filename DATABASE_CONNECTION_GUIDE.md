# 🗄️ Database Connection Guide

Complete guide to connect your Data Management System executable with Appwrite database.

## 📋 Prerequisites

- ✅ Data Management System executable built
- ✅ Appwrite account (free at https://cloud.appwrite.io)
- ✅ Internet connection for database access

## 🚀 Step-by-Step Database Setup

### Step 1: Create Appwrite Project

1. **Go to Appwrite Console**
   - Visit: https://cloud.appwrite.io
   - Sign up/Login with your account

2. **Create New Project**
   - Click "Create Project"
   - Project Name: `Data Management System`
   - Choose your region (closest to you)
   - Click "Create"

3. **Get Project Credentials**
   - Go to Settings > General
   - Copy your **Project ID** (you'll need this)
   - Note your **Project Endpoint** (usually `https://cloud.appwrite.io/v1`)

### Step 2: Set Up Database

1. **Create Database**
   - Go to Databases > Create Database
   - Database ID: `data-management`
   - Name: `Data Management System`
   - Click "Create"

2. **Create Collections**
   
   **Users Collection:**
   - Collection ID: `users`
   - Name: `Users`
   - Permissions: Read/Write for authenticated users
   
   **Sections Collection:**
   - Collection ID: `sections`
   - Name: `Sections`
   - Permissions: Read for all, Write for authenticated users
   
   **Account Records Collection:**
   - Collection ID: `account_records`
   - Name: `Account Records`
   - Permissions: Read/Write for authenticated users
   
   **Files Collection:**
   - Collection ID: `files`
   - Name: `Files`
   - Permissions: Read/Write for authenticated users
   
   **User Activity Collection:**
   - Collection ID: `user_activity`
   - Name: `User Activity`
   - Permissions: Read/Write for authenticated users
   
   **Section Permissions Collection:**
   - Collection ID: `section_permissions`
   - Name: `Section Permissions`
   - Permissions: Read/Write for authenticated users

### Step 3: Configure Collection Attributes

For each collection, add these attributes:

#### Users Collection Attributes:
```
email (String, 255 chars, Required)
full_name (String, 255 chars, Optional)
role (Enum: admin, editor, viewer, custom, Required)
is_active (Boolean, Default: true, Required)
last_login (DateTime, Optional)
```

#### Sections Collection Attributes:
```
name (String, 255 chars, Required)
icon (String, 10 chars, Required)
description (String, 1000 chars, Optional)
fields (String, 2000 chars, Required)
is_active (Boolean, Default: true, Required)
```

#### Account Records Collection Attributes:
```
section_id (String, 255 chars, Required)
data (String, 10000 chars, Required)
created_by (String, 255 chars, Required)
```

#### Files Collection Attributes:
```
name (String, 255 chars, Required)
size (Integer, Required)
type (String, 100 chars, Required)
url (String, 1000 chars, Required)
path (String, 1000 chars, Required)
folder_path (String, 255 chars, Optional)
section_id (String, 255 chars, Optional)
uploaded_by (String, 255 chars, Required)
```

#### User Activity Collection Attributes:
```
user_id (String, 255 chars, Required)
action (String, 100 chars, Required)
section (String, 100 chars, Optional)
details (String, 1000 chars, Optional)
```

#### Section Permissions Collection Attributes:
```
user_id (String, 255 chars, Required)
section_id (String, 255 chars, Required)
can_view (Boolean, Default: false, Required)
can_edit (Boolean, Default: false, Required)
can_delete (Boolean, Default: false, Required)
```

### Step 4: Set Up Indexes

For each collection, create these indexes:

#### Account Records Collection:
- `section_id` (Key index)
- `created_by` (Key index)
- `data_search` (Full-text index on `data`)

#### Files Collection:
- `uploaded_by` (Key index)
- `section_id` (Key index)
- `name_search` (Full-text index on `name`)

#### User Activity Collection:
- `user_id` (Key index)
- `action` (Key index)

#### Section Permissions Collection:
- `user_id` (Key index)
- `section_id` (Key index)
- `user_section` (Unique index on `user_id` + `section_id`)

### Step 5: Set Up Storage

1. **Create Storage Bucket**
   - Go to Storage > Create Bucket
   - Bucket ID: `files`
   - Name: `Files`
   - Permissions: Read/Write for authenticated users
   - Click "Create"

2. **Configure File Settings**
   - Max file size: 100MB (or your preference)
   - Allowed file extensions: All (or restrict as needed)
   - Enable encryption: Yes

### Step 6: Configure Authentication

1. **Enable Authentication**
   - Go to Authentication > Settings
   - Enable "Email/Password" provider
   - Configure session settings:
     - Session Length: 30 days
     - JWT Expiration: 1 hour
   - Save settings

2. **Set Up CORS**
   - Add your domain to allowed origins
   - For local development: `http://localhost:5173`
   - For production: your domain

### Step 7: Configure Application

1. **Update Environment Variables**
   
   Create a `.env` file in your application directory:
   ```env
   # Appwrite Configuration
   VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   VITE_APPWRITE_PROJECT_ID=your_project_id_here
   VITE_APPWRITE_DATABASE_ID=data-management
   VITE_APPWRITE_BUCKET_ID=files
   
   # App Configuration
   VITE_APP_NAME=Data Management System
   VITE_APP_VERSION=1.0.0
   ```

2. **Replace Placeholder Values**
   - Replace `your_project_id_here` with your actual Project ID
   - Verify all other values are correct

### Step 8: Test Connection

1. **Run the Application**
   ```bash
   pnpm run dev
   ```

2. **Test Database Connection**
   - Open the application
   - Try to create an account
   - If successful, database connection is working

3. **Verify Data Storage**
   - Create a test record
   - Upload a test file
   - Check if data appears in Appwrite console

## 🔧 Troubleshooting

### Common Issues

**"Project not found" Error:**
- Verify your Project ID is correct
- Check if the project exists in Appwrite console
- Ensure you're using the correct endpoint

**"Permission denied" Error:**
- Check collection permissions
- Verify user is authenticated
- Ensure CORS is configured correctly

**"Collection not found" Error:**
- Verify collection IDs match exactly
- Check if collections exist in Appwrite console
- Ensure database ID is correct

**File upload fails:**
- Check storage bucket permissions
- Verify file size limits
- Ensure bucket exists and is accessible

### Debug Steps

1. **Check Console Logs**
   - Open browser DevTools
   - Look for error messages
   - Check network requests

2. **Verify Environment Variables**
   - Ensure all variables are set correctly
   - Check for typos in variable names
   - Verify values match Appwrite console

3. **Test API Connection**
   - Use Appwrite console to test API calls
   - Verify authentication is working
   - Check if data can be created/read

## 📊 Database Schema

Your database will have this structure:

```
data-management/
├── users/ (user profiles and roles)
├── sections/ (data section definitions)
├── account_records/ (actual data records)
├── files/ (file metadata)
├── user_activity/ (audit logs)
└── section_permissions/ (user permissions)
```

## 🔒 Security Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use secure storage for production
   - Rotate keys regularly

2. **Database Permissions**
   - Use least privilege principle
   - Regular permission audits
   - Monitor access logs

3. **File Storage**
   - Set appropriate file size limits
   - Scan uploaded files for malware
   - Use encryption for sensitive data

## 🚀 Production Deployment

### For Production Use:

1. **Use Production Appwrite Instance**
   - Consider self-hosted Appwrite
   - Use dedicated server resources
   - Implement backup strategies

2. **Configure Monitoring**
   - Set up error tracking
   - Monitor database performance
   - Track user activity

3. **Implement Backup**
   - Regular database backups
   - File storage backups
   - Disaster recovery plan

## 📞 Support

If you encounter issues:

1. **Check Appwrite Documentation**
   - https://appwrite.io/docs
   - Community forums
   - GitHub issues

2. **Verify Configuration**
   - Double-check all settings
   - Test with minimal configuration
   - Use Appwrite console for debugging

3. **Contact Support**
   - Appwrite support team
   - Community Discord
   - Stack Overflow

---

🎉 **Congratulations!** Your Data Management System is now connected to Appwrite and ready to use!
