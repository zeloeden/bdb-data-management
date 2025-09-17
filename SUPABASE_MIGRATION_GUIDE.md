# 🚀 Supabase Migration Guide

This guide will help you migrate from Appwrite to Supabase for your Data Management System.

## 📋 Pre-Migration Checklist

- [ ] Supabase project created
- [ ] Database schema deployed
- [ ] Storage bucket configured
- [ ] Authentication enabled
- [ ] Environment variables updated
- [ ] Application tested with Supabase

## 🌐 Supabase Setup

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Sign up/Login with your account
3. Click "New Project"
4. Enter project name: "Data Management System"
5. Choose your region
6. Set a strong database password
7. Click "Create new project"

### 2. Get Project Credentials

1. Go to Settings > API
2. Copy your Project URL
3. Copy your `anon` public key
4. Note your Project Reference ID

### 3. Set up Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Copy the entire contents of `database-schema.sql`
3. Paste it into the SQL Editor
4. Click "Run" to execute the schema
5. Verify all tables and policies are created

### 4. Configure Storage

1. Go to Storage in your Supabase dashboard
2. Create a new bucket named "files"
3. Set the bucket to "Public" if you want public file access
4. Configure storage policies as needed

### 5. Enable Authentication

1. Go to Authentication > Settings
2. Enable Email authentication
3. Configure email templates if desired
4. Set up any additional auth providers

## 🔧 Application Setup

### 1. Environment Variables

Create a `.env` file in your project root:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
```

### 2. Install Dependencies

```bash
pnpm install @supabase/supabase-js
```

### 3. Run Setup Script

```bash
pnpm run setup
```

## 📊 Database Schema Overview

The migration includes the following tables:

### Core Tables
- `users` - User profiles and roles
- `sections` - Data section definitions
- `account_records` - Dynamic data records
- `files` - File metadata
- `user_activity` - Activity logging
- `section_permissions` - Granular permissions

### Key Features
- Row Level Security (RLS) enabled on all tables
- Automatic user profile creation via database triggers
- Comprehensive permission system
- Full-text search capabilities
- Audit trail with user activity logging

## 🔐 Security Features

### Row Level Security Policies
- Users can only access their own data
- Admins have full access to all data
- Granular permissions per section
- Secure file upload/download

### Authentication
- Email/password authentication
- Automatic user profile creation
- Role-based access control
- Session management

## 🚀 Migration Benefits

### Performance Improvements
- Faster queries with PostgreSQL
- Built-in full-text search
- Real-time subscriptions
- Automatic backups

### Developer Experience
- Type-safe database queries
- Automatic API generation
- Built-in authentication
- Real-time capabilities

### Scalability
- PostgreSQL performance
- Global CDN for files
- Automatic scaling
- Enterprise-grade security

## 🧪 Testing the Migration

### 1. User Authentication
- [ ] Sign up new user
- [ ] Sign in existing user
- [ ] Password reset
- [ ] User profile updates

### 2. Data Operations
- [ ] Create records in different sections
- [ ] Update existing records
- [ ] Delete records
- [ ] Search functionality

### 3. File Management
- [ ] Upload files
- [ ] Download files
- [ ] Delete files
- [ ] File permissions

### 4. Permissions
- [ ] Admin can access everything
- [ ] Regular users see only permitted sections
- [ ] Permission changes take effect immediately

## 🔧 Troubleshooting

### Common Issues

#### Environment Variables Not Loading
```bash
# Make sure .env file is in project root
# Restart development server after changes
pnpm dev
```

#### Database Connection Issues
```bash
# Verify Supabase URL and key in .env
# Check if database schema was applied correctly
# Ensure RLS policies are enabled
```

#### Authentication Problems
```bash
# Verify email auth is enabled in Supabase
# Check if user profiles are created automatically
# Ensure proper error handling in auth hooks
```

## 📝 Post-Migration Cleanup

After successful migration and testing:

1. Remove Appwrite dependencies:
```bash
pnpm remove appwrite
```

2. Delete Appwrite-related files:
- `src/lib/appwrite.ts`
- `src/hooks/useAuth.ts`
- `setup-appwrite.js`
- `auto-setup-appwrite.js`
- `appwrite-schema.json`

3. Update documentation and README files

## 🎉 Migration Complete!

Your Data Management System is now running on Supabase with:
- ✅ Modern PostgreSQL database
- ✅ Real-time capabilities
- ✅ Enhanced security
- ✅ Better performance
- ✅ Improved developer experience

## 📞 Support

If you encounter any issues during migration:
1. Check the Supabase documentation
2. Review the database logs in Supabase dashboard
3. Verify all environment variables are correct
4. Ensure database schema was applied successfully
