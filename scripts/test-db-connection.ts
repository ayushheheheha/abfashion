/**
 * ABFASHION — Supabase Database Connection & Diagnostics Test Script
 * Run with: npx ts-node scripts/test-db-connection.ts (or node)
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function runDiagnostics() {
  console.log("==================================================");
  console.log("👑 ABFASHION — SUPABASE DATABASE DIAGNOSTICS");
  console.log("==================================================");

  // 1. Check Environment Variables
  console.log("\n📋 1. Checking Environment Variables...");
  console.log(`- NEXT_PUBLIC_SUPABASE_URL: ${supabaseUrl ? "✅ Present (" + supabaseUrl + ")" : "❌ MISSING"}`);
  console.log(`- NEXT_PUBLIC_SUPABASE_ANON_KEY: ${anonKey ? "✅ Present (" + anonKey.slice(0, 15) + "...)" : "❌ MISSING"}`);
  console.log(`- SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? "✅ Present (Configured)" : "⚠️ NOT SET (Optional for public client, required for admin migrations)"}`);

  if (!supabaseUrl || !anonKey) {
    console.log("\n⚠️ NOTICE: Supabase credentials are not yet populated in .env.local.");
    console.log("To connect your live Supabase project:");
    console.log("1. Copy .env.example to .env.local");
    console.log("2. Paste your project URL and keys from https://supabase.com/dashboard/project/_/settings/api");
    console.log("3. Apply the migration in supabase/migrations/20260825000001_initial_schema.sql in the Supabase SQL Editor");
    console.log("4. Run this diagnostic again to confirm connection.");
    console.log("==================================================");
    process.exit(0);
  }

  // 2. Test Public Anon Client
  console.log("\n📡 2. Testing Public Client Connection & RLS Policies...");
  const publicClient = createClient(supabaseUrl, anonKey);

  try {
    const { data: categories, error: catError } = await publicClient
      .from("categories")
      .select("id, name, slug, is_active")
      .limit(5);

    if (catError) {
      console.error("❌ Categories query failed:", catError.message);
    } else {
      console.log(`✅ Categories Table reachable! Found ${categories?.length || 0} active categories.`);
    }

    const { data: products, error: prodError } = await publicClient
      .from("products")
      .select("id, name, slug, price, published")
      .limit(5);

    if (prodError) {
      console.error("❌ Products query failed:", prodError.message);
    } else {
      console.log(`✅ Products Table reachable! Found ${products?.length || 0} published products.`);
    }
  } catch (err: any) {
    console.error("❌ Connection exception:", err.message);
  }

  // 3. Test Privileged Service Role Client (if key provided)
  if (serviceRoleKey) {
    console.log("\n🔑 3. Testing Service Role Admin Client...");
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    try {
      const { count: enquiriesCount, error: enqError } = await adminClient
        .from("enquiries")
        .select("*", { count: "exact", head: true });

      if (enqError) {
        console.error("❌ Admin enquiries table access failed:", enqError.message);
      } else {
        console.log(`✅ Admin client verified! Enquiries table accessible (Count: ${enquiriesCount || 0}).`);
      }
    } catch (err: any) {
      console.error("❌ Admin connection exception:", err.message);
    }
  }

  console.log("\n==================================================");
  console.log("🎉 DIAGNOSTICS COMPLETED");
  console.log("==================================================");
}

runDiagnostics().catch(console.error);
