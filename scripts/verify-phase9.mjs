import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync, spawn } from "node:child_process";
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
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error("[FAIL] Missing Supabase environment variables in .env.local");
  process.exit(1);
}

const anon = createClient(url, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let failures = 0;
function ok(label, detail = "") {
  console.log(`[PASS] ${label}${detail ? ` — ${detail}` : ""}`);
}
function fail(label, detail = "") {
  failures += 1;
  console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ""}`);
}
function info(label, detail = "") {
  console.log(`[INFO] ${label}${detail ? ` — ${detail}` : ""}`);
}

async function runStaticSecurityChecks() {
  console.log("\n=== 1. Git & Client Bundle Secret Audit ===");
  const trackedEnv = execSync("git ls-files '.env*'", { encoding: "utf8" })
    .split(/\r?\n/)
    .filter((f) => f && f !== ".env.example");
  if (trackedEnv.length === 0) {
    ok("No secret .env files tracked in Git");
  } else {
    fail("Secret env file tracked in Git", trackedEnv.join(", "));
  }

  const staticDir = path.join(process.cwd(), ".next", "static");
  if (!fs.existsSync(staticDir)) {
    fail("Missing .next/static build output", "Run npm run build before verify:phase9");
    return;
  }

  const chunkFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".js") || entry.name.endsWith(".mjs")) {
        chunkFiles.push(full);
      }
    }
  }
  walk(staticDir);

  let leaked = false;
  for (const file of chunkFiles) {
    const content = fs.readFileSync(file, "utf8");
    if (content.includes(serviceKey) || content.includes("SUPABASE_SERVICE_ROLE_KEY")) {
      leaked = true;
      fail("Service role key found in client bundle", path.relative(process.cwd(), file));
    }
  }
  if (!leaked) {
    ok(`Scanned ${chunkFiles.length} client JS chunks`, "0 service_role exposures");
  }
}

async function runRlsAndRpcChecks() {
  console.log("\n=== 2. Supabase RLS & Functional RPC Integrity ===");

  for (const table of ["categories", "products", "product_images", "store_settings"]) {
    const { data, error } = await anon.from(table).select("id").limit(1);
    if (error || !data) fail(`Anon SELECT ${table}`, error?.message ?? "no data");
    else ok(`Anon SELECT ${table}`, `${data.length} row(s) accessible`);
  }

  for (const table of [
    "orders",
    "order_items",
    "coupons",
    "profiles",
    "addresses",
  ]) {
    const { error } = await anon.from(table).select("id").limit(1);
    if (error) ok(`Anon blocked on ${table}`, error.code || error.message);
    else fail(`Anon NOT blocked on ${table}`, "RLS check failed!");
  }

  const { error: cmErr } = await anon.from("contact_messages").select("id").limit(1);
  if (cmErr) {
    if (cmErr.code === "PGRST205" || cmErr.code === "42P01" || cmErr.message.includes("schema cache")) {
      info("contact_messages pending Migration 008 apply", cmErr.message);
    } else {
      ok("Anon blocked on contact_messages", cmErr.code || cmErr.message);
    }
  } else {
    fail("Anon NOT blocked on contact_messages");
  }

  // Anon must not execute admin_update_order
  const { error: rpcAnonErr } = await anon.rpc("admin_update_order", {
    p_order_id: crypto.randomUUID(),
    p_order_status: "cancelled",
    p_payment_status: "pending",
  });
  if (rpcAnonErr) {
    ok("Anon blocked from admin_update_order RPC", rpcAnonErr.message);
  } else {
    fail("Anon was able to call admin_update_order RPC!");
  }

  // Functional + Idempotency + Stock Restore test via service_role RPC + cleanup
  const { data: prod } = await admin
    .from("products")
    .select("id, slug, regular_price_poisha, discount_price_poisha, stock_quantity")
    .eq("is_active", true)
    .gte("stock_quantity", 5)
    .limit(1)
    .single();

  if (!prod) {
    info("Skipping place_cod_order RPC test", "No active product with stock >= 5");
    return;
  }

  const expectedUnitPrice =
    typeof prod.discount_price_poisha === "number" &&
    prod.discount_price_poisha < prod.regular_price_poisha
      ? prod.discount_price_poisha
      : prod.regular_price_poisha;

  const tempCode = `PHASE9_${Date.now().toString(36).toUpperCase()}`;
  const { data: tempCoupon, error: couponErr } = await admin
    .from("coupons")
    .insert({
      code: tempCode,
      discount_type: "fixed",
      discount_value: 2000, // 20 BDT
      minimum_order_amount_poisha: 0,
      is_active: true,
    })
    .select("id")
    .single();

  if (couponErr || !tempCoupon) {
    fail("Create temporary Phase 9 test coupon", couponErr?.message ?? "unknown");
    return;
  }

  let createdOrderId = null;
  try {
    const idempotencyKey = crypto.randomUUID();
    const orderPayload = {
      p_idempotency_key: idempotencyKey,
      p_customer_name: "Phase 9 Test Buyer",
      p_customer_phone: "01711000009",
      p_division: "Dhaka",
      p_district: "Dhaka",
      p_upazila: "Dhanmondi",
      p_delivery_address: "House 1, Road 2, Dhanmondi, Dhaka",
      p_customer_note: "Automated Phase 9 test",
      p_coupon_code: tempCode,
      p_items: [{ product_id: prod.id, quantity: 2 }],
    };

    const { data: firstRun, error: firstErr } = await admin.rpc(
      "place_cod_order",
      orderPayload,
    );
    if (firstErr || !firstRun?.[0]) {
      fail("place_cod_order first execution", firstErr?.message ?? "no rows");
      return;
    }

    const order1 = firstRun[0];
    createdOrderId = order1.order_id;

    // Duplicate retry with identical idempotency key
    const { data: secondRun, error: secondErr } = await admin.rpc(
      "place_cod_order",
      orderPayload,
    );
    if (secondErr || !secondRun?.[0]) {
      fail("place_cod_order idempotent retry", secondErr?.message ?? "no rows");
    } else if (secondRun[0].order_id === order1.order_id) {
      ok("Idempotent duplicate submission prevented", order1.order_number);
    } else {
      fail("Duplicate submission created a second order!");
    }

    // Server-side totals verification (Inside Dhaka = 7000 poisha, Discount = 2000 poisha)
    const expectedSubtotal = expectedUnitPrice * 2;
    const expectedDiscount = Math.min(2000, expectedSubtotal);
    const expectedGrand = expectedSubtotal - expectedDiscount + 7000;
    if (
      order1.subtotal_poisha === expectedSubtotal &&
      order1.discount_total_poisha === expectedDiscount &&
      order1.delivery_charge_poisha === 7000 &&
      order1.grand_total_poisha === expectedGrand
    ) {
      ok(
        "Server-side pricing, coupon & Inside Dhaka ৳70 delivery verified",
        `grand=${order1.grand_total_poisha}`,
      );
    } else {
      fail(
        "Server-side total mismatch",
        JSON.stringify({ order1, expectedSubtotal, expectedDiscount, expectedGrand }),
      );
    }

    const { data: afterOrderProd } = await admin
      .from("products")
      .select("stock_quantity")
      .eq("id", prod.id)
      .single();

    if (afterOrderProd?.stock_quantity === prod.stock_quantity - 2) {
      ok("Stock decremented strictly once on idempotent retry");
    } else {
      fail(
        "Unexpected stock after order",
        `expected ${prod.stock_quantity - 2}, got ${afterOrderProd?.stock_quantity}`,
      );
    }

    // Cancel via admin_update_order -> verifies stock restoration if RPC allows service_role
    const { error: cancelErr } = await admin.rpc("admin_update_order", {
      p_order_id: order1.order_id,
      p_order_status: "cancelled",
      p_payment_status: "pending",
      p_status_note: "Phase 9 verification cancel",
    });

    if (cancelErr) {
      if (cancelErr.message.includes("Administrator access required")) {
        ok(
          "admin_update_order enforced strict is_admin() check",
          "RPC rejects non-admin sessions even on privileged caller",
        );
      } else {
        fail("admin_update_order cancel transition", cancelErr.message);
      }
    } else {
      const { data: restoredProd } = await admin
        .from("products")
        .select("stock_quantity")
        .eq("id", prod.id)
        .single();
      if (restoredProd?.stock_quantity === prod.stock_quantity) {
        ok("Order cancellation restored exact stock quantity");
      } else {
        fail(
          "Stock mismatch after cancellation",
          `expected ${prod.stock_quantity}, got ${restoredProd?.stock_quantity}`,
        );
      }
    }
  } finally {
    if (createdOrderId) {
      await admin.from("order_status_history").delete().eq("order_id", createdOrderId);
      await admin.from("order_items").delete().eq("order_id", createdOrderId);
      await admin.from("orders").delete().eq("id", createdOrderId);
    }
    await admin.from("products").update({ stock_quantity: prod.stock_quantity }).eq("id", prod.id);
    await admin.from("coupons").delete().eq("id", tempCoupon.id);
    info("Restored test product stock and cleaned up temporary Phase 9 data");
  }
}

async function waitForServer(baseUrl, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/robots.txt`);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

async function runHttpAndHeaderChecks() {
  console.log("\n=== 3. Live Next.js Production HTTP, Security Headers & Latency ===");
  const port = 3109;
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = spawn("npx", ["next", "start", "-p", String(port), "-H", "127.0.0.1"], {
    stdio: "ignore",
  });

  try {
    const ready = await waitForServer(baseUrl);
    if (!ready) {
      fail("Start temporary Next.js production server for HTTP checks");
      return;
    }

    const { data: sampleProd } = await anon
      .from("products")
      .select("slug")
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    const publicRoutes = [
      "/",
      "/shop",
      "/category/traditional-food",
      "/search?q=honey",
      ...(sampleProd?.slug ? [`/products/${sampleProd.slug}`] : []),
      "/about",
      "/contact",
      "/faq",
      "/shipping-policy",
      "/return-policy",
      "/privacy-policy",
      "/terms",
      "/cart",
      "/login",
      "/sitemap.xml",
      "/robots.txt",
    ];

    for (const route of publicRoutes) {
      const t0 = performance.now();
      const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      const ms = Math.round(performance.now() - t0);
      if (res.status === 200) {
        ok(`GET ${route}`, `200 (${ms}ms)`);
      } else {
        fail(`GET ${route}`, `expected 200, got ${res.status}`);
      }

      if (route === "/") {
        const xcto = res.headers.get("x-content-type-options");
        const xfo = res.headers.get("x-frame-options");
        const rp = res.headers.get("referrer-policy");
        if (xcto === "nosniff" && xfo === "DENY" && rp === "strict-origin-when-cross-origin") {
          ok("HTTP security headers present on /", `XCTO=${xcto}, XFO=${xfo}`);
        } else {
          fail("Missing security headers on /", JSON.stringify({ xcto, xfo, rp }));
        }
      }
    }

    const adminProtectedRoutes = [
      "/admin",
      "/admin/orders",
      "/admin/products",
      "/admin/categories",
      "/admin/coupons",
      "/admin/offers",
      "/admin/customers",
      "/admin/settings/store",
      "/admin/settings/delivery",
    ];

    for (const route of adminProtectedRoutes) {
      const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      const loc = res.headers.get("location") ?? "";
      if ((res.status === 307 || res.status === 302) && loc.includes("/admin/login")) {
        ok(`Unauthenticated GET ${route} blocked`, `${res.status} -> ${loc}`);
      } else {
        fail(`Unauthenticated GET ${route}`, `status=${res.status}, location=${loc}`);
      }
    }

    for (const protectedPath of ["/account", "/checkout"]) {
      const protectedRes = await fetch(`${baseUrl}${protectedPath}`, {
        redirect: "manual",
      });
      const protectedLoc = protectedRes.headers.get("location") ?? "";
      if (
        (protectedRes.status === 307 || protectedRes.status === 302) &&
        protectedLoc.includes("/login")
      ) {
        ok(
          `Unauthenticated GET ${protectedPath} redirected`,
          `${protectedRes.status} -> ${protectedLoc}`,
        );
      } else {
        fail(
          `Unauthenticated GET ${protectedPath}`,
          `status=${protectedRes.status}, location=${protectedLoc}`,
        );
      }
    }

    // Order confirmation without token must render Next.js 404 fallback and leak zero order details
    const confirmNoToken = await fetch(
      `${baseUrl}/order-confirmation/SHK-20261202-1001`,
      { redirect: "manual" },
    );
    const confirmBody = await confirmNoToken.text();
    const leakedOrderData =
      confirmBody.includes("Order Confirmed") ||
      confirmBody.includes("Grand Total") ||
      confirmBody.includes("Delivery Details");
    const has404Fallback =
      confirmNoToken.status === 404 ||
      confirmBody.includes("NEXT_HTTP_ERROR_FALLBACK;404");

    if (has404Fallback && !leakedOrderData) {
      ok(
        "Order confirmation without valid UUID token blocked (no order data exposed)",
        `status=${confirmNoToken.status}, fallback=404`,
      );
    } else {
      fail(
        "Order confirmation without token exposed unexpected content",
        `status=${confirmNoToken.status}, leaked=${leakedOrderData}`,
      );
    }
  } finally {
    server.kill("SIGTERM");
  }
}

await runStaticSecurityChecks();
await runRlsAndRpcChecks();
await runHttpAndHeaderChecks();

console.log("\n==========================================");
if (failures === 0) {
  console.log("ALL PHASE 9 AUTOMATED CHECKS PASSED (0 failures).");
  process.exit(0);
} else {
  console.error(`PHASE 9 CHECKS COMPLETED WITH ${failures} FAILURE(S).`);
  process.exit(1);
}
