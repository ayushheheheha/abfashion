/**
 * ABFASHION — Browser Supabase Client
 * Safe for use in client components with public anon key and Row Level Security (RLS).
 */

import { createBrowserClient } from "@supabase/ssr";
import { Database } from "@/types/database";
import { getSupabaseEnv } from "./config";

let clientInstance: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createClient() {
  if (clientInstance) return clientInstance;

  const { url, anonKey } = getSupabaseEnv();
  clientInstance = createBrowserClient<Database>(url, anonKey);
  return clientInstance;
}
