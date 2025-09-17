# Strapi Migration Guide

This guide will help you migrate from Appwrite/Supabase to Strapi for your data management system.

## What is Strapi?

Strapi is a headless CMS that provides:
- **Database**: Built-in database support (SQLite, PostgreSQL, MySQL, MariaDB)
- **API**: Auto-generated REST and GraphQL APIs
- **Admin Panel**: Built-in admin interface for content management
- **Authentication**: JWT-based authentication system
- **File Upload**: Built-in file upload and management
- **Permissions**: Role-based access control

## Setup Instructions

### 1. Start Strapi Backend

```bash
cd strapi-backend
npm run develop
```

This will start Strapi on `http://localhost:1337`

### 2. Create Admin User

1. Open `http://localhost:1337/admin`
2. Create your first admin user
3. Complete the setup process

### 3. Configure Content Types

The following content types have been created:

- **Sections**: Organize data into different sections
- **Account Records**: Store actual data records
- **File Uploads**: Manage file uploads and attachments
- **User Activity**: Log user actions and audit trail
- **Section Permissions**: Manage user access to sections

### 4. Configure Permissions

1. Go to Settings > Users & Permissions > Roles
2. Configure permissions for each role:
   - **Public**: No access (default)
   - **Authenticated**: Basic read access
   - **Admin**: Full access

### 5. Environment Variables

Add these to your `.env` file:

```env
# Strapi Configuration
VITE_STRAPI_URL=http://localhost:1337
VITE_STRAPI_API_TOKEN=your_api_token_here
```

### 6. Update Frontend

Replace your existing database calls with Strapi API calls:

#### Before (Appwrite):
```typescript
import { appwriteHelpers } from '../lib/appwrite';

const sections = await appwriteHelpers.getSections();
```

#### After (Strapi):
```typescript
import { useStrapiAPI } from '../hooks/useStrapiAuth';

const { getSections } = useStrapiAPI();
const sections = await getSections();
```

## API Endpoints

### Authentication
- `POST /api/auth/local` - Login
- `POST /api/auth/local/register` - Register
- `GET /api/users/me` - Get current user

### Sections
- `GET /api/sections` - Get all sections
- `GET /api/sections/:id` - Get section by ID
- `POST /api/sections` - Create section
- `PUT /api/sections/:id` - Update section
- `DELETE /api/sections/:id` - Delete section

### Account Records
- `GET /api/account-records` - Get all records
- `GET /api/account-records/:id` - Get record by ID
- `POST /api/account-records` - Create record
- `PUT /api/account-records/:id` - Update record
- `DELETE /api/account-records/:id` - Delete record

### File Uploads
- `POST /api/upload` - Upload file
- `GET /api/file-uploads` - Get uploaded files
- `DELETE /api/file-uploads/:id` - Delete file

## Migration Steps

### 1. Data Migration

If you have existing data in Appwrite/Supabase, you'll need to migrate it:

```typescript
// Example migration script
import { strapiAPI } from './lib/strapi';
import { appwriteHelpers } from './lib/appwrite';

async function migrateData() {
  // Get data from old system
  const oldSections = await appwriteHelpers.getSections();
  const oldRecords = await appwriteHelpers.getSectionRecords('section-id');

  // Migrate sections
  for (const section of oldSections) {
    await strapiAPI.createSection({
      name: section.name,
      description: section.description,
      color: section.color || '#3B82F6'
    });
  }

  // Migrate records
  for (const record of oldRecords) {
    await strapiAPI.createAccountRecord({
      title: record.data.title || 'Untitled',
      data: record.data,
      section: record.section_id
    });
  }
}
```

### 2. Update Components

Update your React components to use Strapi hooks:

```typescript
// Before
import { useAuth } from '../hooks/useAuth';

// After
import { useStrapiAuth } from '../hooks/useStrapiAuth';
```

### 3. Update API Calls

Replace all database calls with Strapi API calls:

```typescript
// Before
const records = await appwriteHelpers.getSectionRecords(sectionId);

// After
const { getAccountRecords } = useStrapiAPI();
const records = await getAccountRecords(sectionId);
```

## Benefits of Strapi

1. **Admin Panel**: Built-in admin interface for content management
2. **REST API**: Auto-generated REST API with filtering, sorting, and pagination
3. **GraphQL**: Optional GraphQL API
4. **Authentication**: Built-in JWT authentication
5. **File Management**: Built-in file upload and management
6. **Permissions**: Role-based access control
7. **Database Agnostic**: Support for multiple databases
8. **Extensible**: Plugin system for extending functionality

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure CORS is configured in Strapi
2. **Authentication Errors**: Check if JWT token is valid
3. **Permission Errors**: Verify user has correct permissions
4. **File Upload Issues**: Check file size limits and allowed file types

### Debug Mode

Enable debug mode in Strapi:

```bash
DEBUG=strapi:* npm run develop
```

## Next Steps

1. Start Strapi backend
2. Create admin user
3. Configure content types and permissions
4. Update frontend to use Strapi API
5. Migrate existing data
6. Test all functionality
7. Deploy to production

## Support

- [Strapi Documentation](https://docs.strapi.io/)
- [Strapi Community](https://forum.strapi.io/)
- [Strapi GitHub](https://github.com/strapi/strapi)
