import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_KEY: z.string().min(1),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

function readPublicKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function readServiceRoleKey(): string | undefined {
  const raw =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!raw || raw.includes("your-supabase-")) return undefined;
  return raw;
}

/**
 * Returns validated public Supabase environment variables.
 * Supports both NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 */
export function getSupabasePublicEnv() {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_KEY: readPublicKey(),
  });

  if (!parsed.success) {
    throw new Error(
      "Missing or invalid NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY. Configure .env.local before using Supabase.",
    );
  }

  return parsed.data;
}

/**
 * Returns whether public Supabase environment variables are currently configured.
 */
export function hasSupabasePublicEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = readPublicKey();
  if (!url || !key) return false;
  if (url.includes("your-project-ref") || key.includes("your-supabase-")) {
    return false;
  }

  return publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_KEY: key,
  }).success;
}

/**
 * Server-only helper for privileged Supabase environment variables.
 * Never import or call this from client components.
 */
export function getSupabaseServerAdminEnv() {
  if (typeof window !== "undefined") {
    throw new Error(
      "getSupabaseServerAdminEnv() cannot be called in the browser.",
    );
  }

  const parsed = serverEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_KEY: readPublicKey(),
    SUPABASE_SERVICE_ROLE_KEY: readServiceRoleKey(),
  });

  if (!parsed.success) {
    throw new Error(
      "Missing or invalid SUPABASE_SERVICE_ROLE_KEY or public Supabase env vars.",
    );
  }

  return parsed.data;
}
