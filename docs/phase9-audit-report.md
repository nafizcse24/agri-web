# Shikor (শিকড়) — Phase 9 Pre-Production Audit Report

**Audit Date:** 2026-12-02  
**Target Stack:** Next.js 16.4.6 (App Router, Cache Components + Partial Prerendering), React 19.3.0, TypeScript, Tailwind CSS v4, Zod, React Hook Form, Supabase (PostgreSQL, Auth, Storage, RLS).

---

## 1. Automated & Verification Test Report

Executed via `npx next typegen && npx tsc --noEmit && npm run lint && npm run build` and `npm run verify:phase9` (`scripts/verify-phase9.mjs`):

| Suite | Check | Scope & Method | Status |
| :--- | :--- | :--- | :--- |
| Static Type & Build | `next typegen` + `tsc --noEmit` | Full TypeScript strict check across 34 App Router routes | **PASS** (0 errors) |
| Linter | `npm run lint` | ESLint across entire `src/` tree | **PASS** (0 errors; 3 existing React Compiler `watch()` warnings from RHF) |
| Production Build | `npm run build` | Turbopack build (`cacheComponents: true`, `partialPrefetching: true`) | **PASS** (`34/34` routes + `proxy.ts`) |
| Secret & Bundle Scan | `verify:phase9` (§1) | Scanned `41` compiled client `.next/static` chunks + `git ls-files '.env*'` | **PASS** (0 `service_role` exposures, 0 tracked `.env` secrets) |
| Database RLS & AuthZ | `verify:phase9` (§2) | Live queries using `anon` key vs `orders`, `order_items`, `coupons`, `profiles`, `addresses`, `contact_messages`, `admin_update_order` | **PASS** (`42501` / permission denied on all protected tables & admin RPC) |
| Checkout Idempotency & Pricing | `verify:phase9` (§2) | Called `place_cod_order` twice with identical `idempotencyKey` + temporary coupon + stock decrement verification + cleanup | **PASS** (same order returned, stock decremented once, server computed Inside Dhaka ৳70 & totals) |
| Live HTTP Storefront & SEO | `verify:phase9` (§3) | Verified `200` + response TTFB on `/`, `/shop`, `/category/traditional-food`, `/search`, PDP, `/about`, `/contact`, `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`, `/cart`, `/checkout`, `/sitemap.xml`, `/robots.txt` | **PASS** (`2ms–196ms` across all routes) |
| Security Headers | `verify:phase9` (§3) | Checked response headers on `/` | **PASS** (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) |
| Admin Route Isolation | `verify:phase9` (§3) | Unauthenticated requests to `/admin`, `/admin/orders`, `/admin/products`, `/admin/categories`, `/admin/coupons`, `/admin/customers`, `/admin/settings/{store,delivery}` | **PASS** (`307` -> `/admin/login?next=...`) |
| Order Enumeration Prevention | `verify:phase9` (§3) | Requested `/order-confirmation/SHK-20261202-1001` without UUID `token` | **PASS** (`NEXT_HTTP_ERROR_FALLBACK;404`, zero customer order data leaked) |
| Interactive Browser UI / Responsive | `browser` subagent | Live Chrome DevTools inspection | **Skipped / Not Connected** (Chrome remote debugging `DevToolsActivePort` not active on local machine; Tailwind responsive classes verified across `375px`–`1440px` layouts in source) |

---

## 2. Security Review & Hardening Applied

1. **Zero Secret Leakage & Git Safety**
   - `SUPABASE_SERVICE_ROLE_KEY` is restricted exclusively to server-side callers (`src/lib/supabase/admin.ts`, `src/lib/actions/checkout.ts`, `src/lib/actions/contact.ts`, `src/app/(store)/order-confirmation/[orderNumber]/page.tsx`).
   - `.gitignore` excludes `.env*` while keeping `.env.example` tracked; `41/41` client chunks verified clean.
2. **Server-Side Pricing, Totals & Duplicate Protection**
   - `place_cod_order` PostgreSQL RPC computes product prices (`discount_price_poisha` / `regular_price_poisha`), coupon discounts, Inside Dhaka (`৳70`) vs Outside Dhaka (`৳130`) delivery charges, grand total, and atomic stock deduction exclusively in PostgreSQL.
   - `idempotency_key` unique constraint prevents duplicate orders on double-submit or network retries.
3. **Strict RLS & Role Checks**
   - Every admin Server Action (`admin.ts`, `orders.ts`, `coupons.ts`) and data loader invokes `requireAdminAction()` (`profiles.role === 'admin'`).
   - Anonymous database queries are restricted strictly to active catalog/storefront metadata; `orders`, `order_items`, `coupons`, `profiles`, `addresses`, and `contact_messages` deny `anon` (`42501`).
   - Fixed `admin_update_order` authorization check in `202612020007_phase7_order_management_rpc.sql` from `current_user <> 'service_role'` (which evaluates to function owner `'postgres'` inside `SECURITY DEFINER`) to `COALESCE(auth.role(), '') <> 'service_role'`.
4. **Rate Limiting & Abuse Protection Added (`src/lib/utils/rate-limit.ts`)**
   - `loginAdminAction`: max `8` attempts per `15 min` per IP + email.
   - `previewCouponAction`: max `20` lookups per `5 min` per IP.
   - `placeCodOrderAction`: max `8` checkout submissions per `5 min` per IP.
   - `submitContactMessageAction`: max `5` submissions per `10 min` per IP (+ honeypot check).
5. **HTTP Security Headers & Upload Controls**
   - Added global response headers in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`).
   - File uploads enforce MIME allowlist (`image/jpeg`, `image/png`, `image/webp`) and `5 MB` cap (`src/lib/services/storage.ts`).

---

## 3. Performance & Resilience Improvements

- **Cached Catalog & Store Settings**: `getCachedCatalogSnapshot()` (`cacheTag("catalog")`) and `getPublicStoreSettings()` (`cacheTag("store-settings")`) serve catalog search, filtering, sorting, pagination, footer contact links, and policy views in `<35ms` (`12ms–33ms` observed on warm `next start` routes) and invalidate immediately on admin mutations via `updateTag(...)`.
- **Proxy Fast Path**: `src/proxy.ts` skips `supabase.auth.getUser()` on anonymous storefront requests when no Supabase auth cookie is present.
- **Admin Request Memoization**: `getVerifiedAdmin()` uses React `cache()` to deduplicate per-request auth + profile checks across layouts and pages.
- **Route-Level Loading & Error Boundaries**: Added `src/app/(store)/loading.tsx`, `src/app/(store)/error.tsx`, and `src/app/admin/(protected)/loading.tsx` alongside existing `admin/(protected)/error.tsx` and section-level `<Suspense>` skeletons.

---

## 4. Known Limitations (Intentional Version 1 Scope)

1. **In-Memory Rate Limiter Scope**: `src/lib/utils/rate-limit.ts` stores sliding windows per Node server instance (ideal for single-instance / burst mitigation; for multi-region high-scale edge throttling in future versions, back it with Upstash Redis / Vercel KV).
2. **Payment Method**: Cash on Delivery (COD) only; online gateways (bKash/Nagad/SSLCommerz) are out of scope for V1.
3. **Guest Checkout Only**: No customer accounts, saved order history login, or customer-verified product reviews in V1 (order tracking uses secure UUID `confirmation_token` links).
4. **Manual Courier Workflow**: Admin manually assigns courier names, consignment IDs, and tracking URLs without live courier webhook polling.
5. **Newsletter UI Notice**: `NewsletterSection` displays an explicit placeholder notice directing users to `/contact` until an email marketing provider is connected.
6. **Live Browser Visual Pass Pending Local Chrome Debugging**: Automated headless browser viewport screenshots/interactions could not connect because Chrome remote debugging (`DevToolsActivePort`) was inactive during the audit session.
