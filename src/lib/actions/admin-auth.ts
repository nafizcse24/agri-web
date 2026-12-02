"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { adminLoginSchema } from "@/lib/validations/admin";

export interface LoginActionResult {
  ok: boolean;
  message: string;
}

/**
 * Authenticates an admin user via Supabase Auth and verifies `profiles.role === 'admin'` on the server.
 */
export async function loginAdminAction(values: {
  email: string;
  password: string;
}): Promise<LoginActionResult> {
  const parsed = adminLoginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid email or password.",
    };
  }

  const rate = await checkRateLimit({
    bucket: "admin-login",
    limit: 8,
    windowMs: 15 * 60 * 1000,
    identifier: parsed.data.email.toLowerCase(),
  });

  if (!rate.allowed) {
    return {
      ok: false,
      message: `Too many login attempts. Please try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).`,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      message: "Invalid email or password.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: "Access denied. This account does not have administrator privileges.",
    };
  }

  return {
    ok: true,
    message: "Signed in successfully.",
  };
}
