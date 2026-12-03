import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/account";
  }
  // Never bounce customer Google logins into admin login
  if (raw.startsWith("/admin")) {
    return "/account";
  }
  return raw;
}

/**
 * Handles Supabase Auth PKCE callback for customer Google OAuth sign-in.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  const redirectBase =
    !isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin;

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${redirectBase}${nextPath}`);
    }
  }

  return NextResponse.redirect(
    `${redirectBase}/login?error=${encodeURIComponent("Google sign-in could not be completed. Please try again.")}`,
  );
}
