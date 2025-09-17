-- Fix superadmin role constraint
-- Run this in your Supabase SQL Editor

-- Drop the existing constraint
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;

-- Add new constraint with superadmin
ALTER TABLE public.users ADD CONSTRAINT users_role_check 
CHECK (role IN ('superadmin', 'admin', 'editor', 'viewer', 'custom'));

-- Update Omar.T to superadmin
UPDATE public.users 
SET role = 'superadmin' 
WHERE email = 'omar.t@bdb.com';

-- Verify the update
SELECT email, full_name, role FROM public.users ORDER BY role;
