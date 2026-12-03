import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { getSupabasePublicEnv } from "@/lib/validations/public-env";

function sanitizeNextPath(raw: string | null | undefined): string {
  if (!raw) return "/account";
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  if (!decoded.startsWith("/") || decoded.startsWith("//")) {
    return "/account";
  }
  if (decoded.startsWith("/admin")) {
    return "/account";
  }
  return decoded;
}

/**
 * Handles Supabase Auth PKCE callback for Google OAuth sign-in.
 * Writes auth cookies directly onto the returned NextResponse.redirect() object
 * so sessions are guaranteed to persist across Next.js / Vercel redirects.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");

  const nextCookie = request.cookies.get("shikor_auth_next")?.value;
  const nextPath = sanitizeNextPath(searchParams.get("next") || nextCookie);

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  const redirectBase =
    !isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin;

  if (oauthError) {
    const errRes = NextResponse.redirect(
      `${redirectBase}/login?error=${encodeURIComponent(oauthError)}`,
    );
    errRes.cookies.delete("shikor_auth_next");
    return errRes;
  }

  if (code) {
    const response = NextResponse.redirect(`${redirectBase}${nextPath}`);
    response.cookies.delete("shikor_auth_next");

    const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_KEY } =
      getSupabasePublicEnv();

    const supabase = createServerClient<Database>(
      NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_KEY,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      },
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return response;
    }

    const failRes = NextResponse.redirect(
      `${redirectBase}/login?error=${encodeURIComponent(error.message || "Google sign-in failed. Please try again.")}`,
    );
    failRes.cookies.delete("shikor_auth_next");
    return failRes;
  }

  const missingCodeRes = NextResponse.redirect(
    `${redirectBase}/login?error=${encodeURIComponent("Google sign-in code was missing or expired. Please try again.")}`,
  );
  missingCodeRes.cookies.delete("shikor_auth_next");
  return missingCodeRes;
}
