"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

interface GoogleSignInButtonProps {
  nextPath?: string;
  label?: string;
  className?: string;
}

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

/**
 * Initiates customer login via Google OAuth using Supabase Auth PKCE flow.
 * Stores desired post-login path in a cookie so `redirectTo` remains clean (/auth/callback)
 * without query-string mismatches against Supabase Redirect URL allowlists.
 */
export function GoogleSignInButton({
  nextPath = "/account",
  label = "Continue with Google · গুগল দিয়ে সাইন ইন",
  className = "w-full",
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleGoogleLogin() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const safeNext =
        nextPath.startsWith("/") &&
        !nextPath.startsWith("//") &&
        !nextPath.startsWith("/admin")
          ? nextPath
          : "/account";

      // Store post-login redirect target safely in cookie for /auth/callback
      document.cookie = `shikor_auth_next=${encodeURIComponent(safeNext)}; path=/; max-age=600; SameSite=Lax`;

      const redirectTo = `${window.location.origin}/auth/callback`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not start Google sign-in.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={loading}
        onClick={handleGoogleLogin}
        className={`h-11 border-border bg-white font-medium text-foreground shadow-xs hover:bg-secondary ${className}`}
      >
        <GoogleLogo className="size-4 shrink-0" />
        <span className="font-bangla">
          {loading ? "Redirecting to Google..." : label}
        </span>
      </Button>
      {errorMsg ? (
        <p role="alert" className="text-xs font-medium text-heritage-red">
          {errorMsg}
        </p>
      ) : null}
    </div>
  );
}
