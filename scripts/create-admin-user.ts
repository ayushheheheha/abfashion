/**
 * ABFASHION — Admin Account Creation & Role Provisioning Script
 * Usage: npx tsx scripts/create-admin-user.ts --email=admin@abfashion.in --password=YourPassword123
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("❌ Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL in .env.local");
  console.error("Service role key is required to provision admin users.");
  process.exit(1);
}

// Parse command line arguments
const args = process.argv.slice(2);
let email = "admin@abfashion.in";
let password = "AdminPassword123!";

args.forEach((arg) => {
  if (arg.startsWith("--email=")) {
    email = arg.split("=")[1];
  } else if (arg.startsWith("--password=")) {
    password = arg.split("=")[1];
  }
});

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function provisionAdmin() {
  console.log("==================================================");
  console.log("👑 ABFASHION — PROVISIONING ADMINISTRATOR ACCOUNT");
  console.log("==================================================");
  console.log(`📧 Target Email: ${email}`);

  // 1. Check if user already exists in auth.users
  const { data: usersData, error: listError } = await adminClient.auth.admin.listUsers();
  
  if (listError) {
    console.error("❌ Failed to list users:", listError.message);
    process.exit(1);
  }

  const existingUser = usersData.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  let userId: string;

  if (existingUser) {
    console.log(`ℹ️ User already exists (ID: ${existingUser.id}). Updating password & admin role metadata...`);
    const { data: updatedUser, error: updateError } = await adminClient.auth.admin.updateUserById(
      existingUser.id,
      {
        password: password,
        email_confirm: true,
        app_metadata: { role: "admin" },
      }
    );

    if (updateError) {
      console.error("❌ Failed to update user:", updateError.message);
      process.exit(1);
    }
    userId = existingUser.id;
    console.log("✅ Updated auth credentials successfully.");
  } else {
    console.log("➕ Creating new Supabase Auth user...");
    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      app_metadata: { role: "admin" },
    });

    if (createError || !newUser.user) {
      console.error("❌ Failed to create user:", createError?.message);
      process.exit(1);
    }
    userId = newUser.user.id;
    console.log(`✅ Created Supabase Auth user (ID: ${userId}).`);
  }

  // 2. Insert into admin_users table (if table exists)
  console.log("🛡️ Inserting record into admin_users allowlist table...");
  const { error: dbError } = await adminClient
    .from("admin_users")
    .upsert({
      id: userId,
      email: email,
      role: "admin",
    }, { onConflict: "id" });

  if (dbError) {
    console.warn(`⚠️ Warning regarding admin_users table: ${dbError.message}`);
    console.log("Note: If the admin_users table migration has not been applied yet, apply supabase/migrations/20260825000002_admin_roles_and_rls.sql in the SQL Editor.");
  } else {
    console.log("✅ Successfully registered in admin_users allowlist table.");
  }

  console.log("\n==================================================");
  console.log("🎉 ADMIN PROVISIONING COMPLETE!");
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log("You can now log in at: /admin/login");
  console.log("==================================================");
}

provisionAdmin().catch((err) => {
  console.error("❌ Unexpected error:", err);
  process.exit(1);
});
