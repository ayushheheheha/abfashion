/**
 * ABFASHION — Admin / Service Role Privileged Supabase Client
 * ⚠️ STRICTLY SERVER-SIDE ONLY. NEVER IMPORT OR CALL IN CLIENT COMPONENTS.
 * Uses SUPABASE_SERVICE_ROLE_KEY to perform privileged operations (seeding, migrations, administrative tasks).
 */

import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database";
import { getSupabaseEnv } from "./config";

export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "❌ FATAL SECURITY ERROR: createAdminClient() was called in a client-side environment! Service role keys must NEVER be exposed to the browser."
    );
  }

  const { url, serviceRoleKey } = getSupabaseEnv();

  if (!serviceRoleKey) {
    throw new Error(
      "[ABFASHION Supabase Admin Error]: SUPABASE_SERVICE_ROLE_KEY is required for privileged server operations. Please set it in your environment."
    );
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
