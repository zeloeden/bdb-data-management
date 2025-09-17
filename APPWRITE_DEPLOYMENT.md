# 🚀 Appwrite Deployment Guide

Complete guide to deploy your Data Management System with Appwrite backend.

## 📋 Pre-Deployment Checklist

- [ ] Appwrite project created and configured
- [ ] Database and collections set up
- [ ] Storage bucket configured
- [ ] Authentication enabled
- [ ] Environment variables configured
- [ ] Application tested locally

## 🌐 Appwrite Setup

### 1. Create Appwrite Project

1. Go to [Appwrite Console](https://cloud.appwrite.io)
2. Sign up/Login with your account
3. Click "Create Project"
4. Enter project name: "Data Management System"
5. Choose your region
6. Click "Create"

### 2. Get Project Credentials

1. Go to Settings > General
2. Copy your Project ID
3. Note your Project Endpoint (usually `https://cloud.appwrite.io/v1`)

### 3. Set up Database

1. Go to Databases > Create Database
2. Database ID: `data-management`
3. Name: "Data Management System"
4. Click "Create"

### 4. Create Collections

Import the collections from `appwrite-schema.json`:

#### Users Collection
```json
{
  "name": "Users",
  "id": "users",
  "attributes": [
    {"key": "email", "type": "string", "size": 255, "required": true},
    {"key": "full_name", "type": "string", "size": 255, "required": false},
    {"key": "role", "type": "enum", "elements": ["admin", "editor", "viewer", "custom"], "default": "viewer", "required": true},
    {"key": "is_active", "type": "boolean", "default": true, "required": true},
    {"key": "last_login", "type": "datetime", "required": false}
  ],
  "indexes": [
    {"key": "email", "type": "unique", "attributes": ["email"]}
  ]
}
```

#### Sections Collection
```json
{
  "name": "Sections",
  "id": "sections",
  "attributes": [
    {"key": "name", "type": "string", "size": 255, "required": true},
    {"key": "icon", "type": "string", "size": 10, "required": true},
    {"key": "description", "type": "string", "size": 1000, "required": false},
    {"key": "fields", "type": "string", "size": 2000, "required": true},
    {"key": "is_active", "type": "boolean", "default": true, "required": true}
  ],
  "indexes": [
    {"key": "name", "type": "unique", "attributes": ["name"]}
  ]
}
```

#### Account Records Collection
```json
{
  "name": "Account Records",
  "id": "account_records",
  "attributes": [
    {"key": "section_id", "type": "string", "size": 255, "required": true},
    {"key": "data", "type": "string", "size": 10000, "required": true},
    {"key": "created_by", "type": "string", "size": 255, "required": true}
  ],
  "indexes": [
    {"key": "section_id", "type": "key", "attributes": ["section_id"]},
    {"key": "created_by", "type": "key", "attributes": ["created_by"]},
    {"key": "data_search", "type": "fulltext", "attributes": ["data"]}
  ]
}
```

#### Files Collection
```json
{
  "name": "Files",
  "id": "files",
  "attributes": [
    {"key": "name", "type": "string", "size": 255, "required": true},
    {"key": "size", "type": "integer", "required": true},
    {"key": "type", "type": "string", "size": 100, "required": true},
    {"key": "url", "type": "string", "size": 1000, "required": true},
    {"key": "path", "type": "string", "size": 1000, "required": true},
    {"key": "folder_path", "type": "string", "size": 255, "required": false},
    {"key": "section_id", "type": "string", "size": 255, "required": false},
    {"key": "uploaded_by", "type": "string", "size": 255, "required": true}
  ],
  "indexes": [
    {"key": "uploaded_by", "type": "key", "attributes": ["uploaded_by"]},
    {"key": "section_id", "type": "key", "attributes": ["section_id"]},
    {"key": "name_search", "type": "fulltext", "attributes": ["name"]}
  ]
}
```

#### User Activity Collection
```json
{
  "name": "User Activity",
  "id": "user_activity",
  "attributes": [
    {"key": "user_id", "type": "string", "size": 255, "required": true},
    {"key": "action", "type": "string", "size": 100, "required": true},
    {"key": "section", "type": "string", "size": 100, "required": false},
    {"key": "details", "type": "string", "size": 1000, "required": false}
  ],
  "indexes": [
    {"key": "user_id", "type": "key", "attributes": ["user_id"]},
    {"key": "action", "type": "key", "attributes": ["action"]}
  ]
}
```

#### Section Permissions Collection
```json
{
  "name": "Section Permissions",
  "id": "section_permissions",
  "attributes": [
    {"key": "user_id", "type": "string", "size": 255, "required": true},
    {"key": "section_id", "type": "string", "size": 255, "required": true},
    {"key": "can_view", "type": "boolean", "default": false, "required": true},
    {"key": "can_edit", "type": "boolean", "default": false, "required": true},
    {"key": "can_delete", "type": "boolean", "default": false, "required": true}
  ],
  "indexes": [
    {"key": "user_id", "type": "key", "attributes": ["user_id"]},
    {"key": "section_id", "type": "key", "attributes": ["section_id"]},
    {"key": "user_section", "type": "unique", "attributes": ["user_id", "section_id"]}
  ]
}
```

### 5. Set up Storage

1. Go to Storage > Create Bucket
2. Bucket ID: `files`
3. Name: "Files"
4. Set permissions:
   - Read: `any`
   - Create: `any`
   - Update: `any`
   - Delete: `any`
5. Click "Create"

### 6. Configure Authentication

1. Go to Authentication > Settings
2. Enable "Email/Password" provider
3. Configure session settings:
   - Session Length: 30 days
   - JWT Expiration: 1 hour
4. Save settings

### 7. Set up Permissions

For each collection, set up permissions:

#### Users Collection
- Read: `users`
- Create: `any`
- Update: `users`
- Delete: `users`

#### Sections Collection
- Read: `any`
- Create: `users`
- Update: `users`
- Delete: `users`

#### Account Records Collection
- Read: `users`
- Create: `users`
- Update: `users`
- Delete: `users`

#### Files Collection
- Read: `users`
- Create: `users`
- Update: `users`
- Delete: `users`

#### User Activity Collection
- Read: `users`
- Create: `any`
- Update: `users`
- Delete: `users`

#### Section Permissions Collection
- Read: `users`
- Create: `users`
- Update: `users`
- Delete: `users`

## 🔧 Environment Configuration

Create `.env` file:

```env
# Appwrite Configuration
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=data-management
VITE_APPWRITE_BUCKET_ID=files

# App Configuration
VITE_APP_NAME=Data Management System
VITE_APP_VERSION=1.0.0
```

## 🚀 Deployment Options

### Option 1: Vercel (Recommended)

1. **Prepare your repository:**
   ```bash
   git add .
   git commit -m "Ready for deployment with Appwrite"
   git push origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/Login with GitHub
   - Click "New Project"
   - Import your repository
   - Configure environment variables
   - Click "Deploy"

### Option 2: Netlify

1. **Prepare your repository:**
   ```bash
   git add .
   git commit -m "Ready for deployment with Appwrite"
   git push origin main
   ```

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Sign up/Login with GitHub
   - Click "New site from Git"
   - Connect your repository
   - Build settings:
     - Build command: `pnpm run build`
     - Publish directory: `dist`
   - Add environment variables
   - Click "Deploy site"

### Option 3: Manual Deployment

1. **Build the application:**
   ```bash
   pnpm run build
   ```

2. **Upload the `dist` folder:**
   - Upload all contents to your hosting provider
   - Ensure SPA routing is supported

## 🔒 Security Configuration

### Appwrite Security

1. **API Keys:**
   - Go to API Keys in Appwrite console
   - Create a new API key with appropriate permissions
   - Use for server-side operations if needed

2. **CORS Settings:**
   - Add your domain to allowed origins
   - Configure CORS for your deployment domain

3. **Rate Limiting:**
   - Configure rate limits for API calls
   - Set appropriate limits for your use case

### Application Security

1. **Environment Variables:**
   - Never commit `.env` files
   - Use secure environment variable storage
   - Rotate keys regularly

2. **User Permissions:**
   - Implement proper role-based access control
   - Review and test permissions regularly
   - Monitor user activity

## 📊 Monitoring & Analytics

### Appwrite Monitoring

1. **Console Dashboard:**
   - Monitor API usage
   - Check error logs
   - Review user activity

2. **Metrics:**
   - Track database queries
   - Monitor storage usage
   - Check authentication metrics

### Application Monitoring

Consider adding:
- Error tracking (Sentry, LogRocket)
- Analytics (Google Analytics, Mixpanel)
- Performance monitoring (Web Vitals)

## 🔄 Updates & Maintenance

### Updating the Application

1. **Pull latest changes:**
   ```bash
   git pull origin main
   pnpm install
   ```

2. **Test locally:**
   ```bash
   pnpm run dev
   ```

3. **Deploy:**
   - Push to your repository
   - Your platform will automatically redeploy

### Database Updates

If you need to update the database schema:

1. Create new attributes in Appwrite console
2. Update application code
3. Test thoroughly
4. Deploy changes

## 🆘 Troubleshooting

### Common Issues

**Build Failures:**
- Check environment variables are set
- Ensure all dependencies are installed
- Review build logs for specific errors

**Database Connection Issues:**
- Verify Appwrite project ID and endpoint
- Check collection permissions
- Ensure database is accessible

**File Upload Issues:**
- Verify storage bucket exists
- Check bucket permissions
- Review file size limits

**Authentication Issues:**
- Check Appwrite auth configuration
- Verify CORS settings
- Review user permissions

### Getting Help

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Review Appwrite documentation
3. Check platform-specific documentation
4. Contact support if needed

## 📈 Scaling

### When to Scale

- High user traffic
- Large file storage needs
- Complex queries
- Real-time requirements

### Scaling Options

1. **Appwrite Scaling:**
   - Upgrade to Pro plan
   - Use multiple regions
   - Optimize queries

2. **Application Scaling:**
   - Use CDN for static assets
   - Implement caching strategies
   - Optimize bundle size

3. **Database Scaling:**
   - Add database indexes
   - Use connection pooling
   - Consider data archiving

---

🎉 **Congratulations!** Your Data Management System is now deployed with Appwrite and ready to use!
