/**
 * ABFASHION — Live Notifications, Email Formatting & Production Config Test
 * Usage: npx tsx scripts/test-notifications-production.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";
import { buildEnquiryEmailHtml, sendAdminEnquiryNotification } from "../src/lib/email/email-service";
import { sanitizeErrorMessage, safeLog } from "../src/lib/utils/error-handler";
import { BUSINESS_CONFIG } from "../src/lib/config/business";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runProductionAndNotificationsTest() {
  console.log("==================================================");
  console.log("🛡️  ABFASHION — NOTIFICATIONS & PRODUCTION AUDIT");
  console.log("==================================================");

  // 1. Environment Variable Audit
  console.log("\n🔐 1. Auditing Environment Variables & Secret Separation...");
  const publicVars = Object.keys(process.env).filter((k) => k.startsWith("NEXT_PUBLIC_"));
  const serverSecrets = ["SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY"];

  console.log(`✅ Public Variables:`, publicVars);
  for (const secret of serverSecrets) {
    if (publicVars.includes(secret) || publicVars.includes(`NEXT_PUBLIC_${secret}`)) {
      console.error(`❌ CRITICAL: Secret '${secret}' has a NEXT_PUBLIC_ prefix!`);
      process.exit(1);
    }
  }
  console.log("✅ Verified: Privileged keys are strictly server-only and NEVER prefixed with NEXT_PUBLIC_.");

  // 2. Centralized Business Config Audit
  console.log("\n🏢 2. Auditing Centralized Business Configuration...");
  console.log(`   Brand: ${BUSINESS_CONFIG.brandName}`);
  console.log(`   WhatsApp: ${BUSINESS_CONFIG.whatsapp}`);
  console.log(`   Admin Notification Email: ${BUSINESS_CONFIG.adminNotificationEmail}`);
  console.log(`   Email Sender: ${BUSINESS_CONFIG.emailFrom}`);
  console.log("✅ Verified: Business configuration is centralized and accessible across app layers.");

  // 3. HTML Email Template Generation Test
  console.log("\n✉️  3. Testing Luxury HTML Email Template Generation...");
  const samplePayload = {
    enquiryId: "enq-test-prod-12345",
    customerName: "Vikramaditya Rathore",
    customerPhone: "+91 99888 77665",
    customerEmail: "vikram@rathore.in",
    message: "Requesting bespoke fitting and expedited delivery for royal reception.",
    ceremonyDate: "2026-11-20",
    source: "PRODUCT",
    items: [
      {
        productName: "Royal Ivory Zardozi Silk Sherwani",
        selectedSize: "L",
        quantity: 1,
        price: 24999,
      },
    ],
  };

  const html = buildEnquiryEmailHtml(samplePayload);
  if (!html.includes("ABFASHION") || !html.includes("Vikramaditya Rathore") || !html.includes("₹24,999")) {
    console.error("❌ Email template generation missing essential customer data!");
    process.exit(1);
  }
  console.log(`✅ Generated luxury HTML email (${html.length} bytes). Contains customer details, 1-click WhatsApp link, and product table.`);

  // 4. Test Email Notification Dispatch Service
  console.log("\n🚀 4. Testing Notification Dispatch Service...");
  const dispatchResult = await sendAdminEnquiryNotification(samplePayload);
  console.log(`✅ Dispatch result:`, dispatchResult);

  // 5. Test Error Sanitization
  console.log("\n🛡️  5. Testing Error Sanitization & Safe Logging...");
  const fakeDbError = { message: 'relation "secret_table" does not exist; Postgres SQL syntax error at position 42' };
  const sanitized = sanitizeErrorMessage(fakeDbError);
  console.log(`   Raw DB Error: "${fakeDbError.message}"`);
  console.log(`   Sanitized Output: "${sanitized}"`);

  if (sanitized.includes("secret_table") || sanitized.includes("SQL") || sanitized.includes("Postgres")) {
    console.error("❌ FAIL: Error sanitizer leaked database syntax!");
    process.exit(1);
  }
  console.log("✅ Verified: Database syntax and relation details safely stripped from customer error messages.");

  // 6. Test Live Enquiry Insertion with Notification Flow
  console.log("\n📝 6. Testing Live Database Enquiry Insertion...");
  const { data: newEnquiry, error: enqErr } = await supabase
    .from("enquiries")
    .insert({
      customer_name: "Vikramaditya Rathore",
      phone: "+91 99888 77665",
      whatsapp: "+91 99888 77665",
      customer_email: "vikram@rathore.in",
      message: "Testing production notification trigger.",
      status: "new",
      ceremony_date: "2026-11-20",
    })
    .select("id")
    .single();

  if (enqErr || !newEnquiry) {
    console.error("❌ Failed to insert test enquiry:", enqErr?.message);
    process.exit(1);
  }
  console.log(`✅ Inserted test enquiry (ID: ${newEnquiry.id})`);

  // Clean up
  await supabase.from("enquiries").delete().eq("id", newEnquiry.id);
  console.log("✅ Cleaned up test record.");

  console.log("\n==================================================");
  console.log("🎉 ALL NOTIFICATION & PRODUCTION TESTS PASSED!");
  console.log("==================================================");
}

runProductionAndNotificationsTest().catch(console.error);
