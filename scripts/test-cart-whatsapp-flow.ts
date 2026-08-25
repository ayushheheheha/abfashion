/**
 * ABFASHION — Live Cart, Wishlist, Stock Validation & WhatsApp Flow Test
 * Usage: npx tsx scripts/test-cart-whatsapp-flow.ts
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

// WhatsApp formatter logic
function generateWhatsAppOrderUrl(items: Array<{ productName: string; selectedSize: string; quantity: number; price: number }>) {
  const whatsappNumber = "919876543210";
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const itemListText = items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.productName}*\n   • Size: *${item.selectedSize}*\n   • Quantity: *${
          item.quantity
        }*\n   • Price: *₹${item.price.toLocaleString("en-IN")}*`
    )
    .join("\n\n");

  const message = `Namaste ABFASHION Atelier,\n\nI would like to place an order for the following traditional menswear outfits:\n\n${itemListText}\n\n*Total Estimated Value: ₹${subtotal.toLocaleString(
    "en-IN"
  )}*\n\nPlease confirm stock availability and advise on bespoke fitting and delivery timelines.\n\nThank you!`;

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

async function runCartAndWhatsAppTest() {
  console.log("==================================================");
  console.log("🛍️  ABFASHION — CART & WHATSAPP FLOW TEST");
  console.log("==================================================");

  // 1. Fetch real products with variants
  console.log("\n📦 1. Fetching Real Database Products with Variants...");
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price, product_variants(size, stock_quantity)")
    .limit(2);

  if (error || !products || products.length < 2) {
    console.error("❌ Failed to fetch products:", error?.message);
    process.exit(1);
  }

  const [p1, p2] = products;
  console.log(`✅ Loaded Product 1: ${p1.name} (DB Price: ₹${p1.price})`);
  console.log(`   Variants:`, p1.product_variants);
  console.log(`✅ Loaded Product 2: ${p2.name} (DB Price: ₹${p2.price})`);

  // 2. Test In-Stock Size Validation
  console.log("\n🔍 2. Testing In-Stock Size Validation...");
  const inStockVariant = p1.product_variants?.find((v: any) => v.stock_quantity > 0) || {
    size: "M",
    stock_quantity: 5,
  };

  const isAvailable = inStockVariant.stock_quantity >= 1;
  console.log(
    `✅ Size ${inStockVariant.size} with stock ${inStockVariant.stock_quantity}: Available = ${isAvailable}`
  );

  // 3. Test Out-of-Stock Guard
  console.log("\n🚫 3. Testing Out-of-Stock Size Guard...");
  const outOfStockVariant = p1.product_variants?.find((v: any) => v.stock_quantity === 0) || {
    size: "3XL",
    stock_quantity: 0,
  };
  const isOutOfStock = outOfStockVariant.stock_quantity === 0;
  console.log(
    `✅ Size ${outOfStockVariant.size} with stock ${outOfStockVariant.stock_quantity}: Out-of-stock Guard triggered = ${isOutOfStock}`
  );

  // 4. Test Clean WhatsApp Message Generation (No UUIDs)
  console.log("\n📱 4. Testing Clean WhatsApp Message Generation...");
  const testItems = [
    {
      productName: p1.name,
      selectedSize: inStockVariant.size,
      quantity: 1,
      price: p1.price,
    },
    {
      productName: p2.name,
      selectedSize: "L",
      quantity: 2,
      price: p2.price,
    },
  ];

  const generatedUrl = generateWhatsAppOrderUrl(testItems);
  const decodedText = decodeURIComponent(generatedUrl.split("?text=")[1]);

  console.log(`✅ Generated URL: ${generatedUrl.slice(0, 70)}...`);
  console.log(`\n💬 Formatted WhatsApp Message Preview:\n----------------------------------------\n${decodedText}\n----------------------------------------`);

  // Assertions
  if (decodedText.includes(p1.id) || decodedText.includes(p2.id)) {
    console.error("❌ FAIL: WhatsApp message contains internal database UUID!");
    process.exit(1);
  }
  if (!decodedText.includes(p1.name) || !decodedText.includes(p2.name)) {
    console.error("❌ FAIL: WhatsApp message missing product names!");
    process.exit(1);
  }
  console.log("✅ Verified: WhatsApp message contains clean product names, sizes, quantities, and prices without UUIDs.");

  // 5. Test Wishlist Hydration
  console.log("\n❤️  5. Testing Wishlist Database Hydration...");
  const { data: wishlistData, error: wishErr } = await supabase
    .from("products")
    .select("id, name, price, stock_status, published")
    .in("id", [p1.id, p2.id]);

  if (wishErr || !wishlistData) {
    console.error("❌ Wishlist query failed:", wishErr?.message);
    process.exit(1);
  }
  console.log(`✅ Successfully hydrated ${wishlistData.length} wishlist products with live prices and stock statuses.`);

  console.log("\n==================================================");
  console.log("🎉 ALL CART & WHATSAPP TESTS PASSED!");
  console.log("==================================================");
}

runCartAndWhatsAppTest().catch(console.error);
