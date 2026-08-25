/**
 * ABFASHION — Server-Side Administrator Authentication & Authorization Helper
 */

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export interface AdminUserSession {
  id: string;
  email: string;
  role: string;
}

/**
 * Server-side verification for Server Components, Actions, and Route Handlers.
 * Throws redirect or error if unauthenticated or unauthorized.
 */
export async function requireAdminSession(): Promise<AdminUserSession> {
  const supabase = createServerSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  // 1. Check JWT metadata role
  const isMetaAdmin = user.app_metadata?.role === "admin" || user.user_metadata?.role === "admin";

  // 2. Check admin_users table allowlist
  let isDbAdmin = false;
  try {
    const { data: adminRecord } = await supabase
      .from("admin_users")
      .select("id, role")
      .eq("id", user.id)
      .maybeSingle();

    if (adminRecord) {
      isDbAdmin = true;
    }
  } catch {
    // If admin_users query fails, rely on verified metadata
  }

  if (!isMetaAdmin && !isDbAdmin) {
    redirect("/admin/login?error=unauthorized");
  }

  return {
    id: user.id,
    email: user.email || "",
    role: "admin",
  };
}
