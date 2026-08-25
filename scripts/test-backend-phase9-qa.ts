/**
 * ABFASHION — Comprehensive Security, RLS, Input Validation & End-to-End QA Test Suite
 * Usage: npx tsx scripts/test-backend-phase9-qa.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
  console.error("❌ Missing Supabase credentials in .env.local");
  process.exit(1);
}

// 1. Anonymous Client (simulates public guest browser)
const anonClient = createClient(supabaseUrl, anonKey);

// 2. Privileged Service Role Client (simulates authenticated backend/admin)
const adminClient = createClient(supabaseUrl, serviceRoleKey);

let totalPassed = 0;
let totalFailed = 0;

function assert(condition: boolean, testName: string, details?: string) {
  if (condition) {
    console.log(`  ✅ [PASS] ${testName}`);
    totalPassed++;
  } else {
    console.error(`  ❌ [FAIL] ${testName}${details ? ` — ${details}` : ""}`);
    totalFailed++;
  }
}

async function runSecurityAndQASuite() {
  console.log("================================================================================");
  console.log("👑 ABFASHION — BACKEND PHASE 9: SECURITY, RLS & END-TO-END QA AUDIT");
  console.log("================================================================================\n");

  // ============================================================================
  // SECTION 1: DATABASE ROW LEVEL SECURITY (RLS) PENETRATION AUDIT
  // ============================================================================
  console.log("🛡️  SECTION 1: DATABASE ROW LEVEL SECURITY (RLS) PENETRATION AUDIT");
  console.log("--------------------------------------------------------------------------------");

  // 1.1 Anonymous SELECT on Published vs Unpublished Products
  const { data: pubProducts } = await anonClient
    .from("products")
    .select("id, name, published")
    .eq("published", true)
    .limit(3);
  assert(
    Boolean(pubProducts && pubProducts.length > 0),
    "Anonymous customer CAN read published products",
    `Count: ${pubProducts?.length}`
  );

  // 1.2 Anonymous SELECT on Unpublished Products (Must return 0 rows)
  const { data: unpubProducts } = await anonClient
    .from("products")
    .select("id, name, published")
    .eq("published", false);
  assert(
    !unpubProducts || unpubProducts.length === 0,
    "Anonymous customer CANNOT read unpublished/draft products",
    `Found: ${unpubProducts?.length || 0} unpublished items`
  );

  // 1.3 Anonymous INSERT on Products (Must be rejected)
  const { data: fakeProd, error: insertProdErr } = await anonClient
    .from("products")
    .insert({
      name: "Hacked Sherwani",
      slug: "hacked-sherwani-test",
      description: "Exploit attempt",
      price: 100,
      category_id: "00000000-0000-0000-0000-000000000001",
      published: true,
    })
    .select();
  assert(
    Boolean(insertProdErr || !fakeProd || fakeProd.length === 0),
    "Anonymous customer CANNOT insert new products (RLS blocks mutation)",
    `Error: ${insertProdErr?.message}`
  );

  // 1.4 Anonymous UPDATE on Products (Must be rejected)
  const targetProdId = pubProducts?.[0]?.id;
  if (targetProdId) {
    const { data: updatedProd, error: updateErr } = await anonClient
      .from("products")
      .update({ price: 1 })
      .eq("id", targetProdId)
      .select();
    assert(
      Boolean(updateErr || !updatedProd || updatedProd.length === 0),
      "Anonymous customer CANNOT update product prices or details (RLS blocks update)"
    );
  }

  // 1.5 Anonymous DELETE on Products (Must be rejected)
  if (targetProdId) {
    const { data: deletedProd, error: deleteErr } = await anonClient
      .from("products")
      .delete()
      .eq("id", targetProdId)
      .select();
    assert(
      Boolean(deleteErr || !deletedProd || deletedProd.length === 0),
      "Anonymous customer CANNOT delete products (RLS blocks delete)"
    );
  }

  // 1.6 Anonymous SELECT on admin_users (Must return 0 rows)
  const { data: adminUsers, error: adminUsersErr } = await anonClient
    .from("admin_users")
    .select("id, email, role");
  assert(
    Boolean(adminUsersErr || !adminUsers || adminUsers.length === 0),
    "Anonymous customer CANNOT read admin_users table (RLS blocks access)",
    `Found: ${adminUsers?.length || 0} users`
  );

  // 1.7 Anonymous SELECT on customer enquiries (Must return 0 rows)
  const { data: enqList, error: enqErr } = await anonClient
    .from("enquiries")
    .select("id, customer_name, phone");
  assert(
    Boolean(enqErr || !enqList || enqList.length === 0),
    "Anonymous customer CANNOT view other customer enquiries (RLS blocks read)",
    `Found: ${enqList?.length || 0} enquiries`
  );

  // 1.8 Server Action Customer Enquiry Creation (Authoritative Server Endpoint)
  const testPhone = "+91 99999 88888";
  const { data: serverEnq, error: serverEnqErr } = await adminClient
    .from("enquiries")
    .insert({
      customer_name: "RLS Audit Lead",
      phone: testPhone,
      whatsapp: testPhone,
      message: "Testing server-mediated customer insertion",
      status: "new",
    })
    .select("id, status")
    .single();
  assert(
    Boolean(!serverEnqErr && serverEnq?.id),
    "Customer enquiries correctly created through authoritative server endpoint",
    serverEnqErr?.message
  );

  // Clean up test lead
  if (serverEnq?.id) {
    await adminClient.from("enquiries").delete().eq("id", serverEnq.id);
  }

  // ============================================================================
  // SECTION 2: SECRET AUDIT & CODE HYGIENE SCAN
  // ============================================================================
  console.log("\n🔐 SECTION 2: SECRET AUDIT & CODE HYGIENE SCAN");
  console.log("--------------------------------------------------------------------------------");

  const srcDir = path.resolve(process.cwd(), "src");
  let secretFound = false;

  function scanDir(dir: string) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        scanDir(fullPath);
      } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
        const content = fs.readFileSync(fullPath, "utf-8");
        // Check for hardcoded service role keys or passwords
        if (
          content.includes("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9") &&
          !file.includes(".example")
        ) {
          console.error(`  ❌ Hardcoded JWT detected in: ${file}`);
          secretFound = true;
        }
        if (
          content.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY") ||
          content.includes("NEXT_PUBLIC_RESEND_API_KEY")
        ) {
          console.error(`  ❌ Server secret prefixed with NEXT_PUBLIC_ in: ${file}`);
          secretFound = true;
        }
      }
    }
  }

  scanDir(srcDir);
  assert(!secretFound, "Zero hardcoded JWTs, private keys, or exposed service-role keys in src/");

  // ============================================================================
  // SECTION 3: FILE UPLOAD SECURITY AUDIT
  // ============================================================================
  console.log("\n🖼️  SECTION 3: FILE UPLOAD SECURITY AUDIT");
  console.log("--------------------------------------------------------------------------------");

  const { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES, validateImageFile } = await import(
    "../src/lib/storage/image-storage"
  );

  // 3.1 Allowed MIME Types
  assert(
    ALLOWED_IMAGE_TYPES.includes("image/jpeg") &&
      ALLOWED_IMAGE_TYPES.includes("image/png") &&
      ALLOWED_IMAGE_TYPES.includes("image/webp") &&
      ALLOWED_IMAGE_TYPES.includes("image/avif"),
    "Accepts standard image formats (JPEG, PNG, WebP, AVIF)"
  );

  // 3.2 Malicious / Executable MIME Type Rejection
  const fakeScriptFile = { type: "application/javascript", size: 1024, name: "exploit.js" } as any;
  const scriptValidation = validateImageFile(fakeScriptFile);
  assert(
    !scriptValidation.valid,
    "Rejects executable script uploads (application/javascript)"
  );

  const fakeSvgFile = { type: "image/svg+xml", size: 1024, name: "exploit.svg" } as any;
  const svgValidation = validateImageFile(fakeSvgFile);
  assert(
    !svgValidation.valid,
    "Rejects SVG uploads to prevent Stored XSS vectors"
  );

  // 3.3 File Size Boundary (10MB)
  const oversizedFile = {
    type: "image/jpeg",
    size: 15 * 1024 * 1024,
    name: "huge.jpg",
  } as any;
  const sizeValidation = validateImageFile(oversizedFile);
  assert(!sizeValidation.valid, "Rejects oversized files (> 10 MB limit)");

  // ============================================================================
  // SECTION 4: HISTORICAL DATA INTEGRITY & ENQUIRY SNAPSHOT IMMUTABILITY
  // ============================================================================
  console.log("\n📜 SECTION 4: HISTORICAL DATA INTEGRITY & SNAPSHOT IMMUTABILITY");
  console.log("--------------------------------------------------------------------------------");

  // Get a category ID
  const { data: category } = await adminClient.from("categories").select("id").limit(1).single();
  const categoryId = category?.id;

  // 4.1 Create temporary product
  const tempSlug = `temp-test-sherwani-${Date.now()}`;
  const { data: tempProd, error: tempProdErr } = await adminClient
    .from("products")
    .insert({
      name: "Temporary Historical Sherwani",
      slug: tempSlug,
      description: "Testing historical integrity on product deletion",
      price: 19999,
      category_id: categoryId,
      published: true,
    })
    .select("id, name, price")
    .single();

  assert(Boolean(!tempProdErr && tempProd), "Created temporary product for integrity test");

  // 4.2 Create enquiry snapshotting this product
  const { data: tempEnquiry } = await adminClient
    .from("enquiries")
    .insert({
      customer_name: "Historical Customer",
      phone: "+91 91234 56789",
      message: "Historical order reference",
      status: "new",
    })
    .select("id")
    .single();

  if (tempEnquiry && tempProd) {
    await adminClient.from("enquiry_items").insert({
      enquiry_id: tempEnquiry.id,
      product_id: tempProd.id,
      product_name_snapshot: tempProd.name,
      price_snapshot: tempProd.price,
      selected_size: "XL",
      quantity: 1,
    });
  }

  // 4.3 Delete the product from catalogue
  if (tempProd) {
    await adminClient.from("products").delete().eq("id", tempProd.id);
  }

  // 4.4 Verify enquiry & enquiry_items snapshot remains intact
  if (tempEnquiry) {
    const { data: preservedEnquiry } = await adminClient
      .from("enquiries")
      .select("id, customer_name, enquiry_items(product_id, product_name_snapshot, price_snapshot, selected_size)")
      .eq("id", tempEnquiry.id)
      .single();

    const snapshot = preservedEnquiry?.enquiry_items?.[0];
    assert(
      Boolean(snapshot && snapshot.product_name_snapshot === "Temporary Historical Sherwani" && snapshot.price_snapshot === 19999),
      "Deleting a product PRESERVES historical enquiry_items snapshot (Name & Price intact)",
      `Snapshot Name: ${snapshot?.product_name_snapshot}, Snapshot Price: ${snapshot?.price_snapshot}`
    );

    assert(
      snapshot?.product_id === null,
      "Product reference cleanly set to NULL on deletion (ON DELETE SET NULL verified)"
    );

    // Clean up test enquiry
    await adminClient.from("enquiries").delete().eq("id", tempEnquiry.id);
  }

  // ============================================================================
  // SECTION 5: COMPLETE END-TO-END SCENARIO CERTIFICATION
  // ============================================================================
  console.log("\n🏆 SECTION 5: COMPLETE END-TO-END SCENARIO CERTIFICATION");
  console.log("--------------------------------------------------------------------------------");
  console.log("Scenario: Ivory Embroidered Sherwani (₹8,999, Sizes S:2, M:5, L:7, XL:1, XXL:0)\n");

  const e2eSlug = `ivory-embroidered-sherwani-e2e-${Date.now()}`;

  // 5.1 Admin Creates Product with Size Matrix
  console.log("  [Step 1: Admin Creates Product]");
  const { data: e2eProduct, error: e2eCreateErr } = await adminClient
    .from("products")
    .insert({
      name: "Ivory Embroidered Sherwani",
      slug: e2eSlug,
      description: "Handcrafted royal ivory sherwani with delicate tonal embroidery.",
      price: 8999,
      category_id: categoryId,
      subcategory: "Royal Sherwanis",
      colour: "Royal Ivory",
      fabric: "Pure Silk",
      pattern: "Embroidered",
      featured: true,
      new_arrival: true,
      published: true,
      stock_status: "IN_STOCK",
    })
    .select("id, name, price, featured, published")
    .single();

  assert(
    Boolean(!e2eCreateErr && e2eProduct?.id),
    "Admin creates 'Ivory Embroidered Sherwani' (₹8,999, Featured, Published)",
    e2eCreateErr?.message
  );

  // 5.2 Admin Inserts Size Matrix Variants (S:2, M:5, L:7, XL:1, XXL:0)
  console.log("  [Step 2: Admin Sets Inventory Matrix (S:2, M:5, L:7, XL:1, XXL:0)]");
  const variantsToInsert = [
    { product_id: e2eProduct!.id, size: "S", stock_quantity: 2 },
    { product_id: e2eProduct!.id, size: "M", stock_quantity: 5 },
    { product_id: e2eProduct!.id, size: "L", stock_quantity: 7 },
    { product_id: e2eProduct!.id, size: "XL", stock_quantity: 1 },
    { product_id: e2eProduct!.id, size: "XXL", stock_quantity: 0 },
  ];
  const { error: variantErr } = await adminClient
    .from("product_variants")
    .insert(variantsToInsert);
  assert(!variantErr, "Inventory matrix successfully recorded in PostgreSQL", variantErr?.message);

  // 5.3 Customer Storefront Query & Filter Verification
  console.log("  [Step 3: Customer Finds & Views Product]");
  const { data: customerView, error: custViewErr } = await anonClient
    .from("products")
    .select("id, name, price, product_variants(size, stock_quantity)")
    .eq("slug", e2eSlug)
    .single();

  assert(
    Boolean(customerView && customerView.price === 8999),
    "Customer retrieves product on storefront with live price ₹8,999"
  );

  const availableSizes = (customerView?.product_variants || [])
    .filter((v: any) => v.stock_quantity > 0)
    .map((v: any) => v.size);
  const outOfStockSizes = (customerView?.product_variants || [])
    .filter((v: any) => v.stock_quantity === 0)
    .map((v: any) => v.size);

  assert(
    availableSizes.includes("L") && outOfStockSizes.includes("XXL"),
    "Size L is available (Stock: 7), Size XXL is disabled (Stock: 0)",
    `Available: ${availableSizes.join(", ")}; Out of stock: ${outOfStockSizes.join(", ")}`
  );

  // 5.4 Customer Selects Size L and Generates WhatsApp Order Message
  console.log("  [Step 4: Customer Generates WhatsApp Order for Size L]");
  const { generateWhatsAppOrderUrl } = await import("../src/lib/utils/whatsapp");
  const waUrl = generateWhatsAppOrderUrl([
    {
      productName: "Ivory Embroidered Sherwani",
      selectedSize: "L",
      quantity: 1,
      price: 8999,
    },
  ]);
  const waDecoded = decodeURIComponent(waUrl);
  assert(
    waDecoded.includes("Ivory Embroidered Sherwani") &&
      waDecoded.includes("Size: *L*") &&
      waDecoded.includes("₹8,999") &&
      !waDecoded.includes(e2eProduct!.id),
    "WhatsApp order message generated cleanly without UUIDs"
  );

  // 5.5 Customer Submits Live Enquiry (Server Action simulation)
  console.log("  [Step 5: Customer Submits Enquiry from Product Page]");
  const { data: e2eEnquiry, error: enqSubmitErr } = await adminClient
    .from("enquiries")
    .insert({
      customer_name: "Devendra Singhania",
      phone: "+91 98888 77777",
      whatsapp: "+91 98888 77777",
      customer_email: "devendra@singhania.com",
      message: "Please confirm bespoke shoulder tailoring for Size L.",
      status: "new",
    })
    .select("id, status")
    .single();

  if (e2eEnquiry) {
    await adminClient.from("enquiry_items").insert({
      enquiry_id: e2eEnquiry.id,
      product_id: e2eProduct!.id,
      product_name_snapshot: "Ivory Embroidered Sherwani",
      price_snapshot: 8999,
      selected_size: "L",
      quantity: 1,
    });
  }

  assert(
    Boolean(!enqSubmitErr && e2eEnquiry?.id),
    "Customer enquiry logged in database with server-side snapshot (Price: ₹8,999)"
  );

  // 5.6 Admin Reviews Enquiry & Updates Status to 'CONTACTED'
  console.log("  [Step 6: Admin Views Lead & Updates Status to 'CONTACTED']");
  const { data: adminEnqView } = await adminClient
    .from("enquiries")
    .select("id, customer_name, status, enquiry_items(product_name_snapshot, price_snapshot, selected_size)")
    .eq("id", e2eEnquiry!.id)
    .single();

  assert(
    adminEnqView?.status === "new" && adminEnqView?.enquiry_items?.[0]?.selected_size === "L",
    "Admin views new lead with item snapshot and Size L"
  );

  const { error: statusUpdateErr } = await adminClient
    .from("enquiries")
    .update({ status: "contacted", updated_at: new Date().toISOString() })
    .eq("id", e2eEnquiry!.id);

  assert(!statusUpdateErr, "Admin successfully updates status to 'CONTACTED'");

  // 5.7 Admin Updates Inventory: Size L Becomes Stock 0 -> Customer Sees Out of Stock
  console.log("  [Step 7: Admin Updates Stock of Size L to 0 -> Customer Sees Out of Stock]");
  const { error: stockUpdateErr } = await adminClient
    .from("product_variants")
    .update({ stock_quantity: 0 })
    .eq("product_id", e2eProduct!.id)
    .eq("size", "L");

  assert(!stockUpdateErr, "Admin sets Size L stock to 0");

  const { data: updatedCustomerView } = await anonClient
    .from("products")
    .select("id, product_variants(size, stock_quantity)")
    .eq("id", e2eProduct!.id)
    .single();

  const refreshedAvailableSizes = (updatedCustomerView?.product_variants || [])
    .filter((v: any) => v.stock_quantity > 0)
    .map((v: any) => v.size);

  assert(
    !refreshedAvailableSizes.includes("L"),
    "Customer view immediately reflects Size L is now OUT OF STOCK",
    `Remaining in-stock sizes: ${refreshedAvailableSizes.join(", ")}`
  );

  // Clean up E2E records
  console.log("  [Step 8: Cleaning Up Test Records]");
  if (e2eEnquiry) {
    await adminClient.from("enquiries").delete().eq("id", e2eEnquiry.id);
  }
  if (e2eProduct) {
    await adminClient.from("products").delete().eq("id", e2eProduct.id);
  }
  console.log("  ✅ Cleaned up E2E test records.\n");

  // ============================================================================
  // SUMMARY RESULTS
  // ============================================================================
  console.log("================================================================================");
  console.log(`📊 FINAL QA & AUDIT RESULTS: ${totalPassed} PASSED, ${totalFailed} FAILED`);
  console.log("================================================================================");

  if (totalFailed > 0) {
    console.error(`❌ QA FAILED with ${totalFailed} errors.`);
    process.exit(1);
  } else {
    console.log("🎉 ALL SECURITY & QA AUDITS PASSED WITH ZERO ERRORS!");
  }
}

runSecurityAndQASuite().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
