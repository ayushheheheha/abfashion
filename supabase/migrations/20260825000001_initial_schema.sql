-- ==============================================================================
-- ABFASHION — INITIAL POSTGRESQL SCHEMA MIGRATION
-- Migration: 20260825000001_initial_schema.sql
-- Description: Core tables for Categories, Products, Variants, Images, Enquiries
-- ==============================================================================

-- 1. Helper function for automated updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_categories_updated_at
BEFORE UPDATE ON categories
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    compare_at_price NUMERIC(10, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= price),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    subcategory TEXT,
    colour TEXT,
    fabric TEXT,
    pattern TEXT,
    featured BOOLEAN NOT NULL DEFAULT false,
    new_arrival BOOLEAN NOT NULL DEFAULT true,
    published BOOLEAN NOT NULL DEFAULT true,
    stock_status TEXT NOT NULL DEFAULT 'IN_STOCK' CHECK (stock_status IN ('IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK')),
    wash_care TEXT DEFAULT 'Dry Clean Only',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_products_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 4. Product Variants (Size & Inventory Matrix)
CREATE TABLE IF NOT EXISTS product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size TEXT NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_product_size UNIQUE (product_id, size)
);

CREATE TRIGGER set_product_variants_updated_at
BEFORE UPDATE ON product_variants
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 5. Product Images (Multiple Photoshoot Angles & Sort Order)
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Enquiries (Customer Ceremony & Sizing Leads)
CREATE TABLE IF NOT EXISTS enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT,
    customer_email TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_discussion', 'closed')),
    ceremony_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_enquiries_updated_at
BEFORE UPDATE ON enquiries
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 7. Enquiry Items (Multi-Item Outfit Snapshots)
CREATE TABLE IF NOT EXISTS enquiry_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name_snapshot TEXT NOT NULL,
    selected_size TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    price_snapshot NUMERIC(10, 2) NOT NULL CHECK (price_snapshot >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR HIGH PERFORMANCE QUERYING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active_sort ON categories(is_active, sort_order ASC);

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(published);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured);
CREATE INDEX IF NOT EXISTS idx_products_new_arrival ON products(new_arrival);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_product_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product_sort ON product_images(product_id, sort_order ASC);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiry_items_enquiry ON enquiry_items(enquiry_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiry_items ENABLE ROW LEVEL SECURITY;

-- 1. Categories RLS Policies
-- Public customers can read active categories
CREATE POLICY "Public can view active categories"
ON categories FOR SELECT
USING (is_active = true);

-- Service role / Authenticated admin full access
CREATE POLICY "Admin full access to categories"
ON categories FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 2. Products RLS Policies
-- Public customers can view published products
CREATE POLICY "Public can view published products"
ON products FOR SELECT
USING (published = true);

-- Service role / Authenticated admin full access
CREATE POLICY "Admin full access to products"
ON products FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 3. Product Variants RLS Policies
-- Public customers can view variants for published products
CREATE POLICY "Public can view variants of published products"
ON product_variants FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM products
        WHERE products.id = product_variants.product_id
        AND products.published = true
    )
);

-- Service role / Authenticated admin full access
CREATE POLICY "Admin full access to product variants"
ON product_variants FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 4. Product Images RLS Policies
-- Public customers can view images for published products
CREATE POLICY "Public can view images of published products"
ON product_images FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM products
        WHERE products.id = product_images.product_id
        AND products.published = true
    )
);

-- Service role / Authenticated admin full access
CREATE POLICY "Admin full access to product images"
ON product_images FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 5. Enquiries RLS Policies
-- Public customers can submit new enquiries
CREATE POLICY "Public can insert new enquiries"
ON enquiries FOR INSERT
WITH CHECK (true);

-- Service role / Admin full access to review and manage enquiries
CREATE POLICY "Admin full access to enquiries"
ON enquiries FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 6. Enquiry Items RLS Policies
-- Public customers can insert items associated with an enquiry
CREATE POLICY "Public can insert enquiry items"
ON enquiry_items FOR INSERT
WITH CHECK (true);

-- Service role / Admin full access to enquiry items
CREATE POLICY "Admin full access to enquiry items"
ON enquiry_items FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
