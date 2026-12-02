import { headers } from "next/headers";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
let lastCleanupAt = 0;

function cleanupExpired(now: number) {
  if (now - lastCleanupAt < 60_000 && store.size < 1000) return;
  lastCleanupAt = now;
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first) return first;
    }
    const realIp = h.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  } catch {
    // Fallback outside request context
  }
  return "unknown";
}

/**
 * Lightweight sliding-window rate limiter for public & auth Server Actions.
 * Designed for single-instance/serverless protection against bursts and brute force.
 */
export async function checkRateLimit(options: {
  bucket: string;
  limit: number;
  windowMs: number;
  identifier?: string;
}): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  cleanupExpired(now);

  const ip = await getClientIp();
  const key = options.identifier
    ? `${options.bucket}:${ip}:${options.identifier}`
    : `${options.bucket}:${ip}`;

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= options.limit) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000),
    );
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
