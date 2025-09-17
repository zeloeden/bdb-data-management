# 🚀 Quick Appwrite Setup Guide

## Step 1: Create Database in Appwrite Console

1. **Go to**: https://cloud.appwrite.io
2. **Sign in** to your account
3. **Select your project** (the one with Project ID: `68c6b82900365418fca9`)
4. **Click "Databases"** in the left sidebar
5. **Click "Create Database"**
6. **Database Name**: `data-management`
7. **Database ID**: `data-management`
8. **Click "Create"**

## Step 2: Create Collections

### Collection 1: Users
1. **Click "Create Collection"**
2. **Collection Name**: `users`
3. **Collection ID**: `users`
4. **Click "Create"**
5. **Add these attributes** (click "Create Attribute" for each):
   - `email` - String, 255 characters, Required
   - `full_name` - String, 255 characters, Required
   - `role` - String, 50 characters, Required, Default: `viewer`
   - `is_active` - Boolean, Required, Default: `true`
   - `created_at` - String, 255 characters, Required
   - `updated_at` - String, 255 characters, Required
   - `last_login` - String, 255 characters, Required

### Collection 2: Sections
1. **Click "Create Collection"**
2. **Collection Name**: `sections`
3. **Collection ID**: `sections`
4. **Click "Create"**
5. **Add these attributes**:
   - `name` - String, 255 characters, Required
   - `description` - String, 1000 characters, Optional
   - `is_active` - Boolean, Required, Default: `true`
   - `created_at` - String, 255 characters, Required

### Collection 3: Account Records
1. **Click "Create Collection"**
2. **Collection Name**: `account_records`
3. **Collection ID**: `account_records`
4. **Click "Create"**
5. **Add these attributes**:
   - `section_id` - String, 255 characters, Required
   - `data` - String, 10000 characters, Required
   - `created_by` - String, 255 characters, Required
   - `created_at` - String, 255 characters, Required
   - `updated_at` - String, 255 characters, Required

### Collection 4: Files
1. **Click "Create Collection"**
2. **Collection Name**: `files`
3. **Collection ID**: `files`
4. **Click "Create"**
5. **Add these attributes**:
   - `name` - String, 255 characters, Required
   - `type` - String, 100 characters, Required
   - `size` - Integer, Required
   - `uploaded_by` - String, 255 characters, Required
   - `created_at` - String, 255 characters, Required

### Collection 5: User Activity
1. **Click "Create Collection"**
2. **Collection Name**: `user_activity`
3. **Collection ID**: `user_activity`
4. **Click "Create"**
5. **Add these attributes**:
   - `user_id` - String, 255 characters, Required
   - `action` - String, 255 characters, Required
   - `section` - String, 255 characters, Required
   - `details` - String, 1000 characters, Required
   - `created_at` - String, 255 characters, Required

## Step 3: Create Storage Bucket

1. **Click "Storage"** in the left sidebar
2. **Click "Create Bucket"**
3. **Bucket Name**: `files`
4. **Bucket ID**: `files`
5. **File Size Limit**: `10MB`
6. **Allowed File Extensions**: `*` (all files)
7. **Click "Create"**

## Step 4: Set Permissions

For each collection:
1. **Click on the collection**
2. **Go to "Settings" tab**
3. **Set permissions**:
   - **Create**: `users` (any authenticated user)
   - **Read**: `users` (any authenticated user)
   - **Update**: `users` (any authenticated user)
   - **Delete**: `users` (any authenticated user)

## Step 5: Enable Authentication

1. **Click "Auth"** in the left sidebar
2. **Click "Settings"**
3. **Enable "Email/Password"** authentication
4. **Save settings**

## Step 6: Test Your Application

1. **Run**: `pnpm dev`
2. **Open**: http://localhost:5174
3. **Click "Sign Up"** tab
4. **Create account**:
   - Email: `admin@bdb.com`
   - Password: `admin123`
   - Full Name: `BDB Admin`
5. **Sign in** and enjoy your application!

## 🎉 You're Done!

Your BDB Data Management System is now fully set up with:
- ✅ Real authentication
- ✅ Cloud database
- ✅ File storage
- ✅ User management
- ✅ Data management
- ✅ Search functionality

**Total setup time: ~5-10 minutes**

