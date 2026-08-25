-- ==============================================================================
-- ABFASHION — PRODUCT IMAGE STORAGE BUCKET & RLS POLICIES
-- Migration: 20260826000001_storage_bucket_and_policies.sql
-- Description: Configures the 'product-images' storage bucket with public read
--              and administrator-only write/delete permissions.
-- ==============================================================================

-- 1. Create or Update 'product-images' Bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    10485760, -- 10MB maximum file size
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

-- 2. Storage Row Level Security (RLS) Policies

-- Policy 1: Public Read Access
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Policy 2: Admin / Service Role Insert Access
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'product-images' AND
    (
        is_admin() OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    )
);

-- Policy 3: Admin / Service Role Update Access
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'product-images' AND
    (
        is_admin() OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    )
);

-- Policy 4: Admin / Service Role Delete Access
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'product-images' AND
    (
        is_admin() OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    )
);
