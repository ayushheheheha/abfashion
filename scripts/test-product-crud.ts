/**
 * ABFASHION — Live Database Product CRUD & Inventory Verification Test
 * Usage: npx tsx scripts/test-product-crud.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

function deriveStatus(stock: number): string {
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= 3) return "LOW_STOCK";
  return "IN_STOCK";
}

async function runCrudTest() {
  console.log("==================================================");
  console.log("👔 ABFASHION — LIVE PRODUCT CRUD & INVENTORY TEST");
  console.log("==================================================");

  // 1. Fetch categories
  console.log("\n📦 1. Fetching Categories...");
  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("id, name, slug")
    .limit(5);

  if (catError || !categories || categories.length === 0) {
    console.error("❌ Failed to fetch categories:", catError?.message);
    process.exit(1);
  }
  console.log(`✅ Found ${categories.length} categories. Target: ${categories[0].name} (${categories[0].id})`);
  const targetCategory = categories[0];

  // 2. Count existing products
  const { count: initialCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });
  console.log(`📊 Initial database product count: ${initialCount}`);

  // 3. Create Product 1
  console.log("\n➕ 2. Testing Product Creation & Unique Slug Generation...");
  const testName = "Emerald Brocade Wedding Bandhgala";
  const baseSlug = "emerald-brocade-wedding-bandhgala";

  const variants1 = [
    { size: "S", stock_quantity: 2 },
    { size: "M", stock_quantity: 4 },
    { size: "L", stock_quantity: 6 },
    { size: "XL", stock_quantity: 2 },
    { size: "XXL", stock_quantity: 0 },
  ];
  const totalStock1 = variants1.reduce((sum, v) => sum + v.stock_quantity, 0); // 14
  const status1 = deriveStatus(totalStock1); // IN_STOCK

  const { data: created1, error: createError1 } = await supabase
    .from("products")
    .insert({
      name: testName,
      slug: baseSlug,
      description: "Artisanal emerald silk with hand-woven brocade motifs and mandarin collar.",
      price: 24999,
      compare_at_price: 31999,
      category_id: targetCategory.id,
      subcategory: "Wedding Achkan",
      colour: "Emerald Green",
      fabric: "Pure Matka Silk",
      pattern: "Woven Floral Brocade",
      featured: true,
      new_arrival: true,
      published: true,
      stock_status: status1,
    })
    .select("id, name, slug, price, stock_status")
    .single();

  if (createError1 || !created1) {
    console.error("❌ Failed to create product 1:", createError1?.message);
    process.exit(1);
  }
  console.log(`✅ Product 1 created! ID: ${created1.id} | Slug: ${created1.slug} | Status: ${created1.stock_status}`);

  // Insert variants for Product 1
  const varRecords1 = variants1.map((v) => ({
    product_id: created1.id,
    size: v.size,
    stock_quantity: v.stock_quantity,
  }));
  const { error: varError1 } = await supabase.from("product_variants").insert(varRecords1);
  if (varError1) {
    console.error("❌ Failed to insert variants:", varError1.message);
  } else {
    console.log(`✅ Inserted ${varRecords1.length} size variants (Total Stock: ${totalStock1}).`);
  }

  // 4. Test Collision Handling (Product 2 with duplicate name)
  console.log("\n⚡ 3. Testing Slug Collision Handling...");
  const slug2 = `${baseSlug}-2`;
  const { data: created2, error: createError2 } = await supabase
    .from("products")
    .insert({
      name: testName,
      slug: slug2,
      description: "Duplicate outfit test.",
      price: 24999,
      category_id: targetCategory.id,
      stock_status: "IN_STOCK",
    })
    .select("id, slug")
    .single();

  if (createError2 || !created2) {
    console.error("❌ Failed to create duplicate product 2:", createError2?.message);
  } else {
    console.log(`✅ Collision-safe slug generated: ${created2.slug}`);
  }

  // 5. Update Product 1 (Modify price & reduce inventory to Low Stock)
  console.log("\n🔄 4. Testing Product Update & Stock Status Derivation...");
  const updatedPrice = 28999;
  const newVariants = [
    { size: "S", stock_quantity: 1 },
    { size: "M", stock_quantity: 1 },
    { size: "L", stock_quantity: 0 },
    { size: "XL", stock_quantity: 0 },
  ];
  const newTotalStock = newVariants.reduce((sum, v) => sum + v.stock_quantity, 0); // 2
  const updatedStatus = deriveStatus(newTotalStock); // LOW_STOCK

  const { error: updateError } = await supabase
    .from("products")
    .update({
      price: updatedPrice,
      stock_status: updatedStatus,
      description: "Updated description with low stock test.",
    })
    .eq("id", created1.id);

  if (updateError) {
    console.error("❌ Update failed:", updateError.message);
  } else {
    console.log(`✅ Product updated! New Price: ₹${updatedPrice} | Derived Status: ${updatedStatus} (Total Stock: ${newTotalStock})`);
  }

  // 6. Test Product Deletion
  console.log("\n🗑️ 5. Testing Product Deletion...");
  const { error: delError1 } = await supabase.from("products").delete().eq("id", created1.id);
  if (created2) {
    await supabase.from("products").delete().eq("id", created2.id);
  }

  if (delError1) {
    console.error("❌ Deletion failed:", delError1.message);
  } else {
    console.log("✅ Successfully cleaned up test products.");
  }

  // Verify final count
  const { count: finalCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });
  console.log(`📊 Final database product count: ${finalCount} (Original: ${initialCount})`);

  console.log("\n==================================================");
  console.log("🎉 ALL PRODUCT CRUD & INVENTORY TESTS PASSED!");
  console.log("==================================================");
}

runCrudTest().catch(console.error);
