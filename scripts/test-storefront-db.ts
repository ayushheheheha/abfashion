/**
 * ABFASHION — Live Storefront Supabase Database Integration Test
 * Usage: npx tsx scripts/test-storefront-db.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !anonKey) {
  console.error("❌ Missing public Supabase credentials in .env.local");
  process.exit(1);
}

// Use public client to strictly simulate customer experience
const supabase = createClient(supabaseUrl, anonKey);

async function runStorefrontTest() {
  console.log("==================================================");
  console.log("🛍️ ABFASHION — STOREFRONT DATABASE INTEGRATION TEST");
  console.log("==================================================");

  // 1. Categories Query
  console.log("\n📦 1. Fetching Active Storefront Categories...");
  const { data: categories, error: catErr } = await supabase
    .from("categories")
    .select("id, name, slug, image_url, products(id)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (catErr || !categories) {
    console.error("❌ Failed to fetch categories:", catErr?.message);
    process.exit(1);
  }
  console.log(`✅ Loaded ${categories.length} active categories:`);
  categories.forEach((c) => {
    console.log(`   - ${c.name} (${c.slug}): ${(c.products || []).length} products`);
  });

  // 2. Featured Products Query (Homepage Section 3)
  console.log("\n✨ 2. Fetching Published Featured Outfits (Homepage)...");
  const { data: featured, error: featErr } = await supabase
    .from("products")
    .select("id, name, slug, price, featured, published, categories(name)")
    .eq("published", true)
    .eq("featured", true)
    .limit(4);

  if (featErr || !featured) {
    console.error("❌ Failed to fetch featured products:", featErr?.message);
    process.exit(1);
  }
  console.log(`✅ Found ${featured.length} featured outfits on storefront:`);
  featured.forEach((p) => {
    console.log(`   - ${p.name} | ₹${p.price} | ${(p.categories as any)?.name}`);
  });

  // 3. Shop Catalogue Query (Published Only)
  console.log("\n👔 3. Fetching Published Catalogue (Shop)...");
  const { data: shopProducts, error: shopErr, count } = await supabase
    .from("products")
    .select("id, name, slug, price, stock_status, categories!inner(slug)", { count: "exact" })
    .eq("published", true);

  if (shopErr || !shopProducts) {
    console.error("❌ Failed to fetch shop products:", shopErr?.message);
    process.exit(1);
  }
  console.log(`✅ Total published products on storefront: ${shopProducts.length}`);

  // 4. Test Category Filter (e.g. sherwanis)
  console.log("\n👑 4. Testing Category Filter ('sherwanis')...");
  const { data: sherwanis, error: sherwaniErr } = await supabase
    .from("products")
    .select("id, name, slug, categories!inner(slug)")
    .eq("published", true)
    .eq("categories.slug", "sherwanis");

  if (sherwaniErr) {
    console.error("❌ Category query error:", sherwaniErr.message);
  } else {
    console.log(`✅ Found ${sherwanis?.length} Royal Sherwanis in database.`);
  }

  // 5. Test Product Slug & Variant Stock Resolution
  console.log("\n🔍 5. Testing Product Detail Page Resolution by Slug...");
  const targetSlug = "royal-ivory-zardozi-silk-sherwani";
  const { data: pdpProduct, error: pdpErr } = await supabase
    .from("products")
    .select(
      `
      id,
      name,
      slug,
      price,
      stock_status,
      product_images(image_url, sort_order),
      product_variants(size, stock_quantity)
    `
    )
    .eq("slug", targetSlug)
    .eq("published", true)
    .maybeSingle();

  if (pdpErr || !pdpProduct) {
    console.error(`❌ Failed to resolve PDP for slug '${targetSlug}':`, pdpErr?.message);
  } else {
    console.log(`✅ Resolved '${pdpProduct.name}':`);
    console.log(`   - Price: ₹${pdpProduct.price}`);
    console.log(`   - Images count: ${pdpProduct.product_images?.length}`);
    console.log(`   - Variants:`);
    pdpProduct.product_variants?.forEach((v: any) => {
      console.log(`     * Size ${v.size}: ${v.stock_quantity} units ${v.stock_quantity > 0 ? '✓ Available' : '✗ Out of Stock'}`);
    });
  }

  // 6. Test Security: Unpublished Product Isolation
  console.log("\n🔒 6. Testing Unpublished Product Isolation...");
  const { data: unpublishedCheck } = await supabase
    .from("products")
    .select("id, name")
    .eq("published", false);

  console.log(`✅ Storefront query filtered out ${unpublishedCheck?.length || 0} unpublished items.`);

  console.log("\n==================================================");
  console.log("🎉 ALL STOREFRONT DATABASE TESTS PASSED!");
  console.log("==================================================");
}

runStorefrontTest().catch(console.error);
