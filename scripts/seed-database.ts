/**
 * ABFASHION — Programmatic Supabase Database Seeder
 * Reads categories & products from the application datasets and populates Supabase PostgreSQL.
 * Usage: npm run db:seed
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";
import { PRODUCTS } from "../src/data/products";
import { CATEGORIES } from "../src/data/categories";

// Load environment variables from .env.local or .env
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing Supabase credentials in .env.local / .env");
  console.error("Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

// Category deterministic valid hex UUID mapping
const CATEGORY_UUIDS: Record<string, string> = {
  "sherwanis": "c1000000-0000-0000-0000-000000000001",
  "kurta-sets": "c1000000-0000-0000-0000-000000000002",
  "indo-western": "c1000000-0000-0000-0000-000000000003",
  "nehru-jackets": "c1000000-0000-0000-0000-000000000004",
  "wedding": "c1000000-0000-0000-0000-000000000005",
};

// Deterministic valid hex UUID generator for products
function getProductUuid(index: number): string {
  const num = (index + 1).toString().padStart(12, "0");
  return `b0000000-0000-0000-0000-${num}`;
}

async function seedDatabase() {
  console.log("👑 ABFASHION — Starting Database Seeding...");
  console.log(`📡 Connecting to: ${supabaseUrl}`);

  // 1. Seed Categories
  console.log("\n📦 1. Seeding Categories...");
  const categoryRecords = CATEGORIES.map((cat, idx) => ({
    id: CATEGORY_UUIDS[cat.slug] || `c1000000-0000-0000-0000-${(idx + 1).toString().padStart(12, "0")}`,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    image_url: cat.image,
    is_active: true,
    sort_order: idx + 1,
  }));

  const { error: catError } = await supabase
    .from("categories")
    .upsert(categoryRecords, { onConflict: "slug" });

  if (catError) {
    console.error("❌ Failed to seed categories:", catError.message);
    process.exit(1);
  }
  console.log(`✅ Seeded ${categoryRecords.length} Categories.`);

  // Query actual category IDs from DB to ensure foreign key integrity
  const { data: dbCategories, error: fetchCatErr } = await supabase
    .from("categories")
    .select("id, slug");

  if (fetchCatErr || !dbCategories) {
    console.error("❌ Failed to fetch category IDs:", fetchCatErr?.message);
    process.exit(1);
  }

  const categoryIdMap = new Map<string, string>();
  dbCategories.forEach((c) => categoryIdMap.set(c.slug, c.id));

  // 2. Seed Products
  console.log("\n👔 2. Seeding Products...");
  const productRecords = PRODUCTS.map((p, idx) => {
    const categoryId = categoryIdMap.get(p.category) || CATEGORY_UUIDS[p.category] || CATEGORY_UUIDS["sherwanis"];

    return {
      id: getProductUuid(idx),
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      compare_at_price: p.compareAtPrice || null,
      category_id: categoryId,
      subcategory: p.subcategory || null,
      colour: p.colours && p.colours[0] ? p.colours[0].name : "Royal Ivory",
      fabric: p.fabric || null,
      pattern: p.pattern || null,
      featured: Boolean(p.featured),
      new_arrival: Boolean(p.newArrival),
      published: true,
      stock_status: p.stockStatus || "IN_STOCK",
      wash_care: p.washCare || "Dry Clean Only",
    };
  });

  const { error: prodError } = await supabase
    .from("products")
    .upsert(productRecords, { onConflict: "slug" });

  if (prodError) {
    console.error("❌ Failed to seed products:", prodError.message);
    process.exit(1);
  }
  console.log(`✅ Seeded ${productRecords.length} Products.`);

  // Fetch actual product IDs by slug
  const { data: dbProducts, error: fetchProdErr } = await supabase
    .from("products")
    .select("id, slug");

  if (fetchProdErr || !dbProducts) {
    console.error("❌ Failed to fetch product IDs:", fetchProdErr?.message);
    process.exit(1);
  }

  const productIdMap = new Map<string, string>();
  dbProducts.forEach((p) => productIdMap.set(p.slug, p.id));

  // 3. Seed Images
  console.log("\n📸 3. Seeding Product Images...");
  const imageRecords: Array<{
    id: string;
    product_id: string;
    image_url: string;
    alt_text: string;
    sort_order: number;
  }> = [];

  PRODUCTS.forEach((p, pIdx) => {
    const pId = productIdMap.get(p.slug) || getProductUuid(pIdx);
    const images = p.images && p.images.length > 0 ? p.images : [p.thumbnail];
    images.forEach((imgUrl, iIdx) => {
      const pNum = (pIdx + 1).toString().padStart(6, "0");
      const iNum = (iIdx + 1).toString().padStart(6, "0");
      imageRecords.push({
        id: `d0000000-0000-0000-0000-${pNum}${iNum}`,
        product_id: pId,
        image_url: imgUrl,
        alt_text: `${p.name} - View ${iIdx + 1}`,
        sort_order: iIdx,
      });
    });
  });

  const { error: imgError } = await supabase
    .from("product_images")
    .upsert(imageRecords, { onConflict: "id" });

  if (imgError) {
    console.error("❌ Failed to seed product images:", imgError.message);
    process.exit(1);
  }
  console.log(`✅ Seeded ${imageRecords.length} Product Images.`);

  // 4. Seed Variants (Sizes & Stock)
  console.log("\n📏 4. Seeding Product Variants...");
  const variantRecords: Array<{
    id: string;
    product_id: string;
    size: string;
    stock_quantity: number;
  }> = [];

  PRODUCTS.forEach((p, pIdx) => {
    const pId = productIdMap.get(p.slug) || getProductUuid(pIdx);
    const sizes = p.sizes || ["S", "M", "L", "XL", "XXL"];
    const baseStock = Math.max(1, Math.floor((p.stockQuantity || 10) / sizes.length));

    sizes.forEach((sz, vIdx) => {
      const pNum = (pIdx + 1).toString().padStart(6, "0");
      const vNum = (vIdx + 1).toString().padStart(6, "0");
      variantRecords.push({
        id: `e0000000-0000-0000-0000-${pNum}${vNum}`,
        product_id: pId,
        size: sz,
        stock_quantity: p.stockStatus === "OUT_OF_STOCK" ? 0 : baseStock,
      });
    });
  });

  const { error: varError } = await supabase
    .from("product_variants")
    .upsert(variantRecords, { onConflict: "product_id,size" });

  if (varError) {
    console.error("❌ Failed to seed product variants:", varError.message);
    process.exit(1);
  }
  console.log(`✅ Seeded ${variantRecords.length} Product Variants.`);

  console.log("\n🎉 Database Seeding Completed Successfully!");
}

seedDatabase().catch((err) => {
  console.error("❌ Unexpected error during seeding:", err);
  process.exit(1);
});
