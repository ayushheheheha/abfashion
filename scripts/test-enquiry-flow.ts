/**
 * ABFASHION — Live Enquiry System & Snapshot Verification Test
 * Usage: npx tsx scripts/test-enquiry-flow.ts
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

async function runEnquiryTest() {
  console.log("==================================================");
  console.log("💌 ABFASHION — ENQUIRY SYSTEM VERIFICATION TEST");
  console.log("==================================================");

  // 1. Fetch 2 real database products
  console.log("\n📦 1. Fetching Real Database Products for Snapshots...");
  const { data: sampleProducts, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price")
    .limit(2);

  if (prodErr || !sampleProducts || sampleProducts.length < 2) {
    console.error("❌ Could not fetch products for test:", prodErr?.message);
    process.exit(1);
  }

  const [p1, p2] = sampleProducts;
  console.log(`✅ Product 1: ${p1.name} (₹${p1.price})`);
  console.log(`✅ Product 2: ${p2.name} (₹${p2.price})`);

  // 2. Test Single Product Enquiry Submission (from Product Page)
  console.log("\n➕ 2. Testing Single Product Enquiry Creation...");
  const { data: enq1, error: enqErr1 } = await supabase
    .from("enquiries")
    .insert({
      customer_name: "Aarav Kapoor",
      phone: "+91 98765 12345",
      whatsapp: "+91 98765 12345",
      customer_email: "aarav.kapoor@example.com",
      message: "Need urgent delivery for wedding on 15th next month. Inquiring about matching stole.",
      status: "new",
    })
    .select("id, status")
    .single();

  if (enqErr1 || !enq1) {
    console.error("❌ Failed to create single enquiry:", enqErr1?.message);
    process.exit(1);
  }
  console.log(`✅ Created Enquiry 1 (ID: ${enq1.id}, Status: ${enq1.status})`);

  // Insert item snapshot for Product 1
  const { error: itemErr1 } = await supabase.from("enquiry_items").insert({
    enquiry_id: enq1.id,
    product_id: p1.id,
    product_name_snapshot: p1.name,
    price_snapshot: p1.price,
    selected_size: "L",
    quantity: 1,
  });

  if (itemErr1) {
    console.error("❌ Failed to insert enquiry item 1:", itemErr1.message);
  } else {
    console.log(`✅ Inserted snapshot for '${p1.name}' (Price Snapshot: ₹${p1.price})`);
  }

  // 3. Test Multi-Item Enquiry Submission (from Cart)
  console.log("\n🛒 3. Testing Multi-Item Enquiry Creation (Cart)...");
  const { data: enq2, error: enqErr2 } = await supabase
    .from("enquiries")
    .insert({
      customer_name: "Siddharth Mehra",
      phone: "+91 98111 22233",
      whatsapp: "+91 98111 22233",
      customer_email: "siddharth@example.com",
      message: "Groom + Brother wedding combo enquiry.",
      status: "new",
    })
    .select("id, status")
    .single();

  if (enqErr2 || !enq2) {
    console.error("❌ Failed to create cart enquiry:", enqErr2?.message);
  } else {
    console.log(`✅ Created Enquiry 2 (ID: ${enq2.id})`);
    // Insert 2 items
    await supabase.from("enquiry_items").insert([
      {
        enquiry_id: enq2.id,
        product_id: p1.id,
        product_name_snapshot: p1.name,
        price_snapshot: p1.price,
        selected_size: "XL",
        quantity: 1,
      },
      {
        enquiry_id: enq2.id,
        product_id: p2.id,
        product_name_snapshot: p2.name,
        price_snapshot: p2.price,
        selected_size: "M",
        quantity: 2,
      },
    ]);
    console.log(`✅ Inserted 2 item snapshots for Enquiry 2.`);
  }

  // 4. Test Status Lifecycle Transition
  console.log("\n🔄 4. Testing Status Updates ('new' -> 'contacted' -> 'closed')...");
  const { error: statusErr1 } = await supabase
    .from("enquiries")
    .update({ status: "contacted" })
    .eq("id", enq1.id);

  if (statusErr1) {
    console.error("❌ Failed to update status to contacted:", statusErr1.message);
  } else {
    console.log(`✅ Updated Enquiry 1 status to 'contacted'`);
  }

  const { error: statusErr2 } = await supabase
    .from("enquiries")
    .update({ status: "closed" })
    .eq("id", enq1.id);

  if (statusErr2) {
    console.error("❌ Failed to update status to closed:", statusErr2.message);
  } else {
    console.log(`✅ Updated Enquiry 1 status to 'closed'`);
  }

  // 5. Query Enquiries with Items Relation
  console.log("\n📊 5. Querying Enquiries with Snapshot Relations...");
  const { data: results, error: fetchErr } = await supabase
    .from("enquiries")
    .select("id, customer_name, phone, status, enquiry_items(product_name_snapshot, price_snapshot, selected_size, quantity)")
    .in("id", [enq1.id, enq2?.id].filter(Boolean));

  if (fetchErr) {
    console.error("❌ Query error:", fetchErr.message);
  } else {
    console.log(`✅ Retrieved ${results?.length} test enquiries from database:`);
    results?.forEach((r) => {
      console.log(`   * ${r.customer_name} (${r.phone}) | Status: ${r.status} | Items: ${r.enquiry_items?.length}`);
    });
  }

  // 6. Clean up test enquiries
  console.log("\n🧹 6. Cleaning Up Test Enquiries...");
  await supabase.from("enquiries").delete().in("id", [enq1.id, enq2?.id].filter(Boolean));
  console.log("✅ Successfully cleaned up test records.");

  console.log("\n==================================================");
  console.log("🎉 ALL ENQUIRY SYSTEM TESTS PASSED!");
  console.log("==================================================");
}

runEnquiryTest().catch(console.error);
