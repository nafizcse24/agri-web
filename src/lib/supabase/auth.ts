import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  fullName: string;
}

export class AdminUnauthorizedError extends Error {
  constructor(message = "Unauthorized: administrator access required.") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

/**
 * Verifies on the server that the current request belongs to a Supabase Auth user
 * whose `profiles.role` in PostgreSQL is `'admin'`.
 * Memoized per-request with React `cache()` so layout + page + services only check once.
 */
export const getVerifiedAdmin = cache(
  async (): Promise<AuthenticatedAdmin | null> => {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "admin") {
      return null;
    }

    return {
      userId: user.id,
      email: user.email ?? "",
      fullName: profile.full_name || "Administrator",
    };
  },
);

/**
 * Guard for protected Admin Server Components and layouts.
 */
export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

/**
 * Guard for protected Admin Server Actions and Route Handlers.
 */
export async function requireAdminAction(): Promise<AuthenticatedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    throw new AdminUnauthorizedError();
  }
  return admin;
}
