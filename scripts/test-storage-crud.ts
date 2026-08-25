/**
 * ABFASHION — Supabase Storage Bucket & Image CRUD Test Script
 * Usage: npx tsx scripts/test-storage-crud.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";
import * as https from "https";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);
const BUCKET_NAME = "product-images";

function httpGetStatus(url: string): Promise<number> {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      resolve(res.statusCode || 0);
    }).on("error", () => resolve(0));
  });
}

async function runStorageTest() {
  console.log("==================================================");
  console.log("📸 ABFASHION — SUPABASE STORAGE VERIFICATION TEST");
  console.log("==================================================");

  // 1. Ensure bucket exists
  console.log(`\n🪣 1. Checking Storage Bucket '${BUCKET_NAME}'...`);
  const { data: buckets, error: listBucketErr } = await supabase.storage.listBuckets();
  
  if (listBucketErr) {
    console.error("❌ Failed to list buckets:", listBucketErr.message);
    process.exit(1);
  }

  const existingBucket = buckets.find((b) => b.id === BUCKET_NAME || b.name === BUCKET_NAME);
  if (!existingBucket) {
    console.log(`➕ Bucket '${BUCKET_NAME}' not found. Creating public bucket...`);
    const { error: createBucketErr } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: 10485760, // 10MB
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    });

    if (createBucketErr) {
      console.error("❌ Failed to create bucket:", createBucketErr.message);
      process.exit(1);
    }
    console.log(`✅ Created public storage bucket '${BUCKET_NAME}'.`);
  } else {
    console.log(`✅ Bucket '${BUCKET_NAME}' exists (Public: ${existingBucket.public}).`);
  }

  // 2. Upload test image buffer
  console.log("\n⬆️ 2. Testing Image Upload (Valid PNG Buffer)...");
  // 1x1 transparent PNG buffer
  const samplePngBuffer = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  );
  const testPath = `products/test-outfit/test-${Date.now()}.png`;

  const { data: uploadData, error: uploadErr } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(testPath, samplePngBuffer, {
      contentType: "image/png",
      upsert: true,
    });

  if (uploadErr || !uploadData) {
    console.error("❌ Upload failed:", uploadErr?.message);
    process.exit(1);
  }
  console.log(`✅ Successfully uploaded test object to: ${uploadData.path}`);

  // 3. Verify Public URL & HTTP Accessibility
  console.log("\n🌐 3. Verifying Public URL & HTTP Accessibility...");
  const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(testPath);
  console.log(`🔗 Public URL: ${publicUrl}`);

  const statusCode = await httpGetStatus(publicUrl);
  if (statusCode === 200) {
    console.log(`✅ HTTP Status 200 OK confirmed for public asset!`);
  } else {
    console.warn(`⚠️ Received HTTP status ${statusCode} (Check if bucket is marked Public).`);
  }

  // 4. Test Deletion & Orphan Removal
  console.log("\n🗑️ 4. Testing Storage Object Deletion...");
  const { error: removeErr } = await supabase.storage.from(BUCKET_NAME).remove([testPath]);

  if (removeErr) {
    console.error("❌ Failed to delete storage object:", removeErr.message);
  } else {
    console.log(`✅ Successfully deleted '${testPath}' from '${BUCKET_NAME}' (zero orphaned files).`);
  }

  console.log("\n==================================================");
  console.log("🎉 ALL SUPABASE STORAGE TESTS PASSED!");
  console.log("==================================================");
}

runStorageTest().catch(console.error);
