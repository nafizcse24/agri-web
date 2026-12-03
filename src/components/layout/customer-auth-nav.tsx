"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthPillState {
  checked: boolean;
  name: string | null;
  avatarUrl: string | null;
}

/**
 * Lightweight client auth status indicator keeping StoreLayout 100% cacheable.
 */
export function CustomerAuthNav() {
  const [authState, setAuthState] = useState<AuthPillState>({
    checked: false,
    name: null,
    avatarUrl: null,
  });

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    try {
      const supabase = createSupabaseBrowserClient();

      const updateFromUser = (
        user: { email?: string; user_metadata?: Record<string, unknown> } | null,
      ) => {
        if (!active) return;
        if (!user) {
          setAuthState({ checked: true, name: null, avatarUrl: null });
          return;
        }
        const meta = user.user_metadata ?? {};
        const fullName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          user.email?.split("@")[0] ||
          "Account";
        const firstName = fullName.trim().split(/\s+/)[0] || "Account";
        const avatarUrl =
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          null;

        setAuthState({ checked: true, name: firstName, avatarUrl });
      };

      supabase.auth.getUser().then(({ data }) => {
        updateFromUser(data.user);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        updateFromUser(session?.user ?? null);
      });

      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Fallback safely to default Sign In link when Supabase env is unavailable
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  if (!authState.checked) {
    return (
      <Link
        href="/login"
        aria-label="Sign in or My Account"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary"
      >
        <User className="size-4 text-primary" />
        <span className="hidden sm:inline">Sign In</span>
      </Link>
    );
  }

  if (authState.name) {
    return (
      <Link
        href="/account"
        aria-label="My Account"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-primary/25 bg-secondary px-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-secondary/80"
      >
        {authState.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={authState.avatarUrl}
            alt={authState.name}
            className="size-5 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <User className="size-4 text-primary" />
        )}
        <span className="hidden max-w-20 truncate sm:inline">
          {authState.name}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      aria-label="Sign in with Google"
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary hover:text-primary"
    >
      <User className="size-4 text-primary" />
      <span className="hidden sm:inline">Sign In</span>
    </Link>
  );
}
