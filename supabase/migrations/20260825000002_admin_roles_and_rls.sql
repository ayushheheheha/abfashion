-- ==============================================================================
-- ABFASHION — ADMIN AUTHENTICATION, ROLES & RLS POLICIES MIGRATION
-- Migration: 20260825000002_admin_roles_and_rls.sql
-- Description: Creates admin_users allowlist table, is_admin() security definer
--              helper, and updates RLS write policies.
-- ==============================================================================

-- 1. Admin Users Table (Linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on admin_users table
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- 2. PostgreSQL Helper Function to Verify Administrator Status
-- Checks if current auth.uid() is in admin_users table or has role 'admin' in JWT app_metadata
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user exists in admin_users table
    IF EXISTS (
        SELECT 1 FROM admin_users
        WHERE admin_users.id = auth.uid()
    ) THEN
        RETURN true;
    END IF;

    -- Check if JWT app_metadata has role = 'admin'
    IF (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' THEN
        RETURN true;
    END IF;

    RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies for admin_users table
CREATE POLICY "Admins can view admin_users"
ON admin_users FOR SELECT
TO authenticated
USING (is_admin());

CREATE POLICY "Service role full access to admin_users"
ON admin_users FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- UPDATE RLS POLICIES FOR STOREFRONT & CATALOGUE
-- Public: Read published products & active categories
-- Admin: Full Insert, Update, Delete permissions
-- ==============================================================================

-- 1. Categories Write Policies
DROP POLICY IF EXISTS "Admin full access to categories" ON categories;

CREATE POLICY "Admins can insert categories"
ON categories FOR INSERT
TO authenticated
WITH CHECK (is_admin());

CREATE POLICY "Admins can update categories"
ON categories FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete categories"
ON categories FOR DELETE
TO authenticated
USING (is_admin());

-- 2. Products Write Policies
DROP POLICY IF EXISTS "Admin full access to products" ON products;

CREATE POLICY "Admins can insert products"
ON products FOR INSERT
TO authenticated
WITH CHECK (is_admin());

CREATE POLICY "Admins can update products"
ON products FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete products"
ON products FOR DELETE
TO authenticated
USING (is_admin());

-- 3. Product Variants Write Policies
DROP POLICY IF EXISTS "Admin full access to product variants" ON product_variants;

CREATE POLICY "Admins can insert product variants"
ON product_variants FOR INSERT
TO authenticated
WITH CHECK (is_admin());

CREATE POLICY "Admins can update product variants"
ON product_variants FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete product variants"
ON product_variants FOR DELETE
TO authenticated
USING (is_admin());

-- 4. Product Images Write Policies
DROP POLICY IF EXISTS "Admin full access to product images" ON product_images;

CREATE POLICY "Admins can insert product images"
ON product_images FOR INSERT
TO authenticated
WITH CHECK (is_admin());

CREATE POLICY "Admins can update product images"
ON product_images FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete product images"
ON product_images FOR DELETE
TO authenticated
USING (is_admin());

-- 5. Enquiries Management Policies
DROP POLICY IF EXISTS "Admin full access to enquiries" ON enquiries;

CREATE POLICY "Admins can view enquiries"
ON enquiries FOR SELECT
TO authenticated
USING (is_admin());

CREATE POLICY "Admins can update enquiries"
ON enquiries FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete enquiries"
ON enquiries FOR DELETE
TO authenticated
USING (is_admin());

-- 6. Enquiry Items Management Policies
DROP POLICY IF EXISTS "Admin full access to enquiry items" ON enquiry_items;

CREATE POLICY "Admins can view enquiry items"
ON enquiry_items FOR SELECT
TO authenticated
USING (is_admin());

CREATE POLICY "Admins can update enquiry items"
ON enquiry_items FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "Admins can delete enquiry items"
ON enquiry_items FOR DELETE
TO authenticated
USING (is_admin());
