import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const withCategories = process.argv.includes("--with-categories");

async function deleteAllRows(table) {
  const { error, count } = await admin
    .from(table)
    .delete({ count: "exact" })
    .not("id", "is", null);

  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      console.log(`[SKIP] ${table}: table not present`);
      return;
    }
    if (error.code === "42501" && table === "contact_messages") {
      console.log(`[WARN] ${table}: ${error.message} (re-run updated Migration 008 to grant service_role access)`);
      return;
    }
    throw new Error(`Failed to clear ${table}: ${error.message}`);
  }
  console.log(`[OK]   Cleared ${count ?? 0} row(s) from ${table}`);
}

console.log("=== Shikor Database Demo Data Cleanup ===");
console.log("(Preserving admin profiles and store delivery settings)\n");

await deleteAllRows("order_status_history");
await deleteAllRows("order_items");
await deleteAllRows("orders");
await deleteAllRows("coupons");
await deleteAllRows("contact_messages");
await deleteAllRows("addresses");
await deleteAllRows("product_images");
await deleteAllRows("products");

if (withCategories) {
  await deleteAllRows("categories");
} else {
  const { error: catErr } = await admin
    .from("categories")
    .update({ image_url: null })
    .like("image_url", "/images/demo/%");
  if (catErr) throw new Error(`Failed to clear demo category image URLs: ${catErr.message}`);
  console.log("[OK]   Removed /images/demo/* URLs from categories (kept category taxonomy)");
}

// Clear placeholder phone/WhatsApp values from store_settings if still default X placeholders
const { data: settings } = await admin.from("store_settings").select("*").limit(1).maybeSingle();
if (settings) {
  const patch = {};
  if (settings.contact_phone && settings.contact_phone.includes("X")) {
    patch.contact_phone = null;
  }
  if (settings.whatsapp_number && settings.whatsapp_number.includes("X")) {
    patch.whatsapp_number = null;
  }
  if (Object.keys(patch).length > 0) {
    const { error: sErr } = await admin
      .from("store_settings")
      .update(patch)
      .eq("id", settings.id);
    if (sErr) throw new Error(`Failed to clean store_settings placeholders: ${sErr.message}`);
    console.log("[OK]   Cleared placeholder contact strings in store_settings");
  }
}

console.log("\nDemo data cleanup complete.");
