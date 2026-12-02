import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return {};

  const parsed = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    parsed[key] = val;
  }
  return parsed;
}

const fileEnv = loadLocalEnv();
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || fileEnv.NEXT_PUBLIC_SUPABASE_URL;
const publicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  fileEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  fileEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || fileEnv.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !publicKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
  );
  process.exit(1);
}

const anonClient = createClient(supabaseUrl, publicKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

console.log("=== Shikor Phase 4 Supabase Verification ===");

let hasFailures = false;

// 1. Public Catalog Reads
for (const table of ["categories", "products", "product_images", "store_settings"]) {
  const { data, error } = await anonClient.from(table).select("id").limit(5);
  if (error) {
    hasFailures = true;
    console.log(`[FAIL] Public SELECT on ${table}: ${error.message}`);
  } else {
    console.log(`[OK]   Public SELECT on ${table}: ${data.length} sample row(s)`);
  }
}

// 2. Protected Tables (anonymous must see 0 rows or RLS denial)
for (const table of ["orders", "order_items", "coupons", "profiles", "addresses"]) {
  const { data, error } = await anonClient.from(table).select("id").limit(5);
  if (error) {
    console.log(`[OK]   Protected ${table} blocked for anon (${error.code || error.message})`);
  } else if ((data ?? []).length === 0) {
    console.log(`[OK]   Protected ${table} returned 0 rows for anon`);
  } else {
    hasFailures = true;
    console.log(`[FAIL] Protected ${table} exposed ${data.length} row(s) to anon!`);
  }
}

// 3. Storage Buckets
const { data: buckets, error: bucketError } =
  await anonClient.storage.listBuckets();
if (bucketError) {
  console.log(`[WARN] Anon listBuckets: ${bucketError.message}`);
} else {
  const names = (buckets ?? []).map((b) => b.id);
  console.log(`[INFO] Visible public buckets: ${names.join(", ") || "(none)"}`);
}

// 4. Optional Service Role Check
if (serviceKey && !serviceKey.includes("your-supabase-")) {
  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: adminBuckets, error: adminBucketErr } =
    await adminClient.storage.listBuckets();
  if (adminBucketErr) {
    hasFailures = true;
    console.log(`[FAIL] Admin listBuckets: ${adminBucketErr.message}`);
  } else {
    const names = (adminBuckets ?? []).map((b) => b.id);
    const missing = ["product-images", "category-images"].filter(
      (b) => !names.includes(b),
    );
    if (missing.length > 0) {
      hasFailures = true;
      console.log(`[FAIL] Missing storage buckets: ${missing.join(", ")}`);
    } else {
      console.log(`[OK]   Storage buckets present: product-images, category-images`);
    }
  }
} else {
  console.log(
    "[WARN] SUPABASE_SERVICE_ROLE_KEY is not set in .env.local (required for admin operations & bucket verification).",
  );
}

if (hasFailures) {
  console.log("\nVerification completed with pending setup/failures above.");
  process.exit(1);
}

console.log("\nAll Supabase checks passed.");
