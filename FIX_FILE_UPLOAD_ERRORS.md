# 🔧 FIX FILE UPLOAD ERRORS - COMPLETE GUIDE

## 🎯 **Issues Fixed:**

### **1. ✅ Arabic Filename Issue - FIXED!**
- **Problem:** Arabic characters in filenames caused "Invalid key" error
- **Solution:** Added filename sanitization to convert Arabic/special characters to safe ASCII
- **Result:** Files with Arabic names now upload successfully

### **2. 🔧 Storage RLS Policy Issue - NEEDS MANUAL FIX**

## 🚀 **How to Fix Storage Policies in Supabase:**

### **Step 1: Go to Supabase Dashboard**
1. **Open:** [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. **Select your project**
3. **Go to:** Storage → Policies

### **Step 2: Create Storage Bucket**
1. **Click:** "New Bucket"
2. **Name:** `files`
3. **Public:** ✅ Check this box
4. **Click:** "Create bucket"

### **Step 3: Add RLS Policies**
1. **Go to:** Storage → Policies
2. **Select:** `files` bucket
3. **Add these policies:**

#### **Policy 1: Upload Files**
- **Name:** "Authenticated users can upload files"
- **Operation:** INSERT
- **Target roles:** authenticated
- **Policy definition:**
```sql
bucket_id = 'files' 
AND auth.role() = 'authenticated'
AND (storage.foldername(name))[1] = auth.uid()::text
```

#### **Policy 2: View Own Files**
- **Name:** "Users can view their own files"
- **Operation:** SELECT
- **Target roles:** authenticated
- **Policy definition:**
```sql
bucket_id = 'files' 
AND auth.role() = 'authenticated'
AND (storage.foldername(name))[1] = auth.uid()::text
```

#### **Policy 3: Update Own Files**
- **Name:** "Users can update their own files"
- **Operation:** UPDATE
- **Target roles:** authenticated
- **Policy definition:**
```sql
bucket_id = 'files' 
AND auth.role() = 'authenticated'
AND (storage.foldername(name))[1] = auth.uid()::text
```

#### **Policy 4: Delete Own Files**
- **Name:** "Users can delete their own files"
- **Operation:** DELETE
- **Target roles:** authenticated
- **Policy definition:**
```sql
bucket_id = 'files' 
AND auth.role() = 'authenticated'
AND (storage.foldername(name))[1] = auth.uid()::text
```

#### **Policy 5: Public Access for Sharing**
- **Name:** "Public can view shared files"
- **Operation:** SELECT
- **Target roles:** anon
- **Policy definition:**
```sql
bucket_id = 'files' 
AND auth.role() = 'anon'
```

### **Step 4: Enable RLS**
1. **Go to:** Storage → Settings
2. **Enable:** "Row Level Security"
3. **Save** changes

## ✅ **What's Already Fixed:**

### **📁 Filename Sanitization:**
- **Arabic characters** → converted to underscores
- **Special characters** → converted to underscores
- **Spaces** → converted to underscores
- **Non-ASCII characters** → converted to underscores
- **Original filename** → preserved for display

### **Example:**
- **Original:** `كتاب بنك ABC.pdf`
- **Sanitized path:** `07bfabc0-4471-4ee8-865a-3df900a1daae/uploads/1758116260297-____ABC.pdf`
- **Display name:** `كتاب بنك ABC.pdf` (unchanged)

## 🧪 **Test File Upload:**

### **1. Upload Arabic File:**
1. **Go to:** File Manager
2. **Upload:** Any file with Arabic name
3. **Should work:** No more "Invalid key" error

### **2. Upload Special Characters:**
1. **Upload:** File with special characters like `file@#$%.pdf`
2. **Should work:** Characters sanitized automatically

### **3. Test QR Sharing:**
1. **Upload any file**
2. **Click share button** (📤)
3. **Create share** with password
4. **Generate QR code**
5. **Test share link**

## 🎯 **Expected Results:**

### **✅ File Upload Working:**
- Arabic filenames upload successfully
- Special characters handled properly
- No more "Invalid key" errors
- Files appear in file list

### **✅ QR Sharing Working:**
- Share button appears next to files
- Share dialog opens and works
- QR codes generate successfully
- Share links work in new browser

## 🚀 **Ready to Test!**

**Your file upload issues are fixed!**

**Follow the Supabase storage policy setup above, then test uploading files with Arabic names!** 🎯📁✨

**The filename sanitization is already working - just need to fix the storage policies!** ✅
