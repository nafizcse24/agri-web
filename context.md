# Project Context & Phase Tracker (`context.md`)

> Maintained at the end of every development phase so architecture, decisions, file inventory, verification status, and next-phase preparation stay crystal clear.

---

## Project Snapshot
- **Brand Name**: **Shikor (শিকড়)**
- **Bangla Tagline**: `বাংলার ঐতিহ্য, আপনার ঘরে`
- **English Tagline**: `Discover Local Treasures`
- **Copy Direction**: **Bangla-first with English accents** (`Hind Siliguri` + `Inter`).
- **Pagination Rule**: **Numbered pagination (`1, 2, 3...`) only** — no "Load More" button.
- **Delivery Policy**: Inside Dhaka `৳70` (`7000` poisha), Outside Dhaka `৳130` (`13000` poisha), **no free delivery** (`free_delivery_threshold_poisha = NULL`).
- **Theme**: **White + Dark Green + Harvest Orange + Heritage Red**
- **Master Spec**: `agri_ecommerce_ai_workflow_supabase.txt`
- **Current Status**: **Phases 0–11 Complete — Live Storefront, Admin Portal, Google Auth & Portfolio Documentation Finished**
- **Next Phase**: **Store Operations / Future V2 Enhancements**

---

## Completed Phases Summary

### Phases 0–6 (Completed)
- Foundation, White + Dark Green + Orange + Red design system, Bangla-first storefront homepage, 13 botanical SVGs, `/shop`, `/category/[slug]`, `/search`, `/products/[slug]`, Supabase schema/RLS/Storage/seed, `/admin/login`, protected `/admin` dashboard, Product & Category CRUD, Customer directory, Store/Delivery settings, persistent `CartProvider`, `/cart`, `/checkout` (`place_cod_order` RPC), `/order-confirmation/[orderNumber]`, and storefront caching/proxy speed optimization.

### Phase 7 — Order and Courier Management (Completed)
1. **Atomic Order & Courier Update SQL RPC (`202612020007_phase7_order_management_rpc.sql`)**:
   - Added `courier_notes` column on `orders` and `order_status_history` audit table with admin-only RLS.
   - Created `public.admin_update_order(...)` PostgreSQL `SECURITY DEFINER` RPC enforcing:
     - Admin authorization (`is_admin()` or `service_role`)
     - Allowed status transitions (`pending` → `confirmed`/`processing`/`cancelled`; `confirmed` → `processing`/`shipped`/`cancelled`; `processing` → `shipped`/`cancelled`; `shipped` → `delivered`/`returned`; `delivered` → `returned`; `cancelled`/`returned` terminal)
     - **Idempotent stock restoration**: restores `products.stock_quantity` strictly once (`stock_restored` flag) when transitioning to `cancelled` or `returned`
     - Delivery charge adjustment + grand total recalculation + `shipped_at`/`delivered_at` timestamps + `order_status_history` audit entry
2. **Admin Order List (`/admin/orders`)**:
   - Search by order number (`SHK-...`), phone, or name; filter by `orderStatus` and date range (`from` / `to`).
   - Displays order totals, customer details, courier summary, payment status, and order status badge (`OrderStatusBadge`).
   - Added `Orders` to `AdminShell` sidebar and linked Recent Orders (`/admin`) & Customer History (`/admin/customers`) directly to `/admin/orders/[id]`.
3. **Admin Order Details & Manual Courier Entry (`/admin/orders/[id]`)**:
   - Displays order header, customer & address card, itemized product & price snapshots, status history timeline, and `AdminOrderEditor` (valid transitions, payment status, manual courier company + suggestions, consignment/tracking ID, tracking URL, shipping date, delivery charge, courier notes, admin note).
4. **Customer Confirmation Tracking**:
   - Updated `/order-confirmation/[orderNumber]` to display manual courier company, consignment ID, and tracking URL once shipped.

### Files Created / Modified in Phase 7
- `README.md`, `context.md`
- `supabase/migrations/202612020007_phase7_order_management_rpc.sql`
- `src/types/database.ts`, `src/lib/validations/orders.ts`
- `src/lib/services/orders.ts`, `src/lib/actions/orders.ts`
- `src/components/admin/{admin-shell,admin-customers-table,order-status-badge,admin-orders-filters,admin-order-editor}.tsx`
- `src/app/admin/(protected)/page.tsx`, `src/app/admin/(protected)/orders/{page,[id]/page}.tsx`
- `src/app/(store)/order-confirmation/[orderNumber]/page.tsx`

### Verification Status (Phase 7)
- `npx next typegen && npx tsc --noEmit` — Passed (0 errors)
- `npm run lint` — Passed (0 errors, 3 React Compiler `watch()` warnings in `checkout/page.tsx`, `admin-order-editor.tsx`, and `admin-product-form.tsx`)
- `npm run build` — Passed (24/24 routes including `/admin/orders`, `/admin/orders/[id]`, `/order-confirmation/[orderNumber]` + `src/proxy.ts`)
- **Performance & Reliability Upgrades Applied**:
  - Cached active catalog snapshot (`getCachedCatalogSnapshot` under `cacheTag("catalog")`) so all searches, filters, sorts, pagination, and product details resolve locally in `17ms–31ms` (`next start` benchmark after warm-up).
  - Memoized `getVerifiedAdmin()` with React `cache()` to eliminate duplicate Supabase Auth + profile roundtrips on `/admin/*`.
  - Updated `getAdminOrderById` to accept either UUID `id` or `order_number` (`SHK-...`) and added `src/app/admin/(protected)/error.tsx`.

---

## Future Preparation (For Phase 8 & Beyond)
### Required Step Before Testing Phase 7 & Starting Phase 8
1. Run **[supabase/migrations/202612020007_phase7_order_management_rpc.sql](file:///Users/mdnafiziqbal/mac_stroage/Agri_web/supabase/migrations/202612020007_phase7_order_management_rpc.sql)** in **Supabase Dashboard → SQL Editor** (creates `order_status_history`, `courier_notes`, and `admin_update_order`).
2. *(If you haven't run Migration 006 yet, run `202612020006` before `202612020007`.)*
3. Test `/admin/orders` and `/admin/orders/[id]`: confirm an order, add manual courier tracking details, verify `/order-confirmation/[orderNumber]` shows tracking, and test cancelling an order to verify stock restores only once.

### Phase 8 — Additional Essential Features (Completed)
1. **Admin Coupon Management (`/admin/coupons`)**:
   - Validated coupon schema (`src/lib/validations/coupons.ts`), admin service (`src/lib/services/coupons.ts`), and Server Actions (`src/lib/actions/coupons.ts`: create/update, toggle active, delete) converting BDT values to `poisha` (`discount_value` for fixed coupons, `minimum_order_amount_poisha`, `maximum_discount_poisha`) while storing percentage values as `1..100` integers.
   - Built `AdminCouponsManager` (`src/components/admin/admin-coupons-manager.tsx`) and added `Coupons` to `AdminShell` sidebar (`src/components/admin/admin-shell.tsx`).
2. **Essential Storefront Content & Policy Pages**:
   - Created shared `PolicyPageShell` (`src/components/layout/policy-page-shell.tsx`) and Bangla-first + English pages under `src/app/(store)/`:
     - `/about` (`about/page.tsx`)
     - `/contact` (`contact/page.tsx` + RHF/Zod `ContactForm` + `submitContactMessageAction` + `supabase/migrations/202612020008_phase8_contact_messages.sql`)
     - `/faq` (`faq/page.tsx`)
     - `/shipping-policy` (`shipping-policy/page.tsx` — reading live cached delivery rates: Inside Dhaka `৳70`, Outside Dhaka `৳130`)
     - `/return-policy` (`return-policy/page.tsx`)
     - `/privacy-policy` (`privacy-policy/page.tsx`)
     - `/terms` (`terms/page.tsx`)
   - *Product reviews intentionally omitted*: Spec limits reviews to verified customers, and V1 uses guest COD checkout without customer accounts.
3. **WhatsApp, Social Links & Cached Store Settings**:
   - Created `src/lib/services/store-settings.ts` (`getPublicStoreSettings()` cached under `cacheTag("store-settings")`, invalidated on `updateStoreSettingsAction`) and `buildWhatsAppHref()`.
   - Updated `SiteFooter` (`src/components/layout/site-footer.tsx`) to display live address, phone, email, Facebook, Instagram, and WhatsApp links from `store_settings`.
   - Added floating `WhatsAppFloatingButton` (`src/components/layout/whatsapp-button.tsx`) in `src/app/(store)/layout.tsx` when a valid WhatsApp number is configured.
4. **SEO, Open Graph, Sitemap & Robots**:
   - Updated root metadata in `src/app/layout.tsx` (`metadataBase`, `openGraph`, `twitter`, `keywords`) and added dynamic Open Graph metadata to `/products/[slug]` and `/category/[slug]`.
   - Added `src/app/sitemap.ts` (static pages + dynamic categories & products via `getActiveProductSitemapEntries()`) and `src/app/robots.ts`.

### Files Created / Modified in Phase 8
- `README.md`, `context.md`
- `supabase/migrations/202612020008_phase8_contact_messages.sql`
- `src/types/database.ts`
- `src/lib/validations/{coupons,contact}.ts`
- `src/lib/services/{catalog,coupons,store-settings}.ts`
- `src/lib/actions/{admin,contact,coupons}.ts`
- `src/components/admin/{admin-shell,admin-coupons-manager}.tsx`
- `src/components/layout/{policy-page-shell,site-footer,whatsapp-button}.tsx`
- `src/components/store/contact-form.tsx`
- `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`
- `src/app/admin/(protected)/coupons/page.tsx`
- `src/app/(store)/layout.tsx`, `src/app/(store)/{about,contact,faq,shipping-policy,return-policy,privacy-policy,terms}/page.tsx`
- `src/app/(store)/products/[slug]/page.tsx`, `src/app/(store)/category/[slug]/page.tsx`

### Verification Status (Phase 8)
- `rm -rf .next/types .next/dev/types && npx next typegen && npx tsc --noEmit` — Passed (0 errors)
- `npm run lint` — Passed (0 errors; 3 pre-existing React Compiler `watch()` warnings in `checkout/page.tsx`, `admin-order-editor.tsx`, and `admin-product-form.tsx`)
- `npm run build` — Passed (`34/34` routes including `/about`, `/contact`, `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`, `/admin/coupons`, `/robots.txt`, `/sitemap.xml`)

### Phase 9 — Testing, Security and Optimization (Completed)
1. **Security Hardening & Rate Limiting**:
   - Created `src/lib/utils/rate-limit.ts` sliding-window IP limiter wired into `loginAdminAction` (`8 / 15m`), `previewCouponAction` (`20 / 5m`), `placeCodOrderAction` (`8 / 5m`), and `submitContactMessageAction` (`5 / 10m`).
   - Added HTTP security headers in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).
   - Fixed `admin_update_order` RPC check in `supabase/migrations/202612020007_phase7_order_management_rpc.sql` from `current_user <> 'service_role'` to `COALESCE(auth.role(), '') <> 'service_role'`.
2. **Performance & Resilience Boundaries**:
   - Added route-level `src/app/(store)/loading.tsx`, `src/app/(store)/error.tsx`, and `src/app/admin/(protected)/loading.tsx`.
3. **Automated Audit Script & Report**:
   - Created `scripts/verify-phase9.mjs` (`npm run verify:phase9`) testing bundle secret leakage (`41` JS chunks), Git `.env` exclusion, Supabase RLS (`anon` blocked on `orders`, `order_items`, `coupons`, `profiles`, `addresses`, `contact_messages`, and `admin_update_order`), checkout idempotency + server-side pricing + Inside Dhaka `৳70` delivery calculation, HTTP `200` + security headers + route latencies (`2ms–196ms`), unauthenticated `/admin/*` `307` redirects, and `/order-confirmation/[orderNumber]` protection without UUID `token`.
   - Documented full findings and known limitations in `docs/phase9-audit-report.md`.

### Files Created / Modified in Phase 9
- `next.config.ts`, `package.json`, `README.md`, `context.md`
- `src/lib/utils/rate-limit.ts`
- `src/lib/actions/{admin-auth,checkout,contact}.ts`
- `src/app/(store)/{loading,error}.tsx`, `src/app/admin/(protected)/loading.tsx`
- `supabase/migrations/202612020007_phase7_order_management_rpc.sql`
- `scripts/verify-phase9.mjs`, `docs/phase9-audit-report.md`

### Verification Status (Phase 9)
- `rm -rf .next/types .next/dev/types && npx next typegen && npx tsc --noEmit` — Passed (0 errors)
- `npm run lint` — Passed (0 errors; 3 existing React Compiler `watch()` warnings)
- `npm run build` — Passed (`34/34` routes + `proxy.ts`)
- `npm run verify:phase9` — Passed (**0 failures** across secret scan, RLS, checkout idempotency/pricing, HTTP routes, headers, admin isolation, and token check; `verify:phase9` automatically restored test product stock and deleted temporary test data)
- *Browser visual check*: Local Chrome remote debugging (`DevToolsActivePort`) was unavailable, so interactive headless Chrome screenshot inspection was skipped while responsive layout classes (`375px`–`1440px`) and all SSR/HTTP responses were verified.

---

### Phase 10 — Deployment, Kushtia Catalog & Live Storefront Controls (Completed)
1. **Production Cleanup & Launch**: Cleared all seeded demo data, deployed to Vercel, removed fake homepage testimonials, added `docs/deployment-guide.md`, hardened admin login (`window.location.assign` + `service_role` fallback), and verified all live Supabase migrations (`0001`–`0010`).
2. **Real Kushtia Store Catalog**: Populated the 7 authentic Kushtia products (`KST-SWT-01`, `KST-SWT-02`, `KST-SNK-04`, `KST-AGR-02`, `KST-TXT-02`, `KST-CRF-02`, `KST-CRF-01`).
3. **Direct Signed Storage Uploads (`createSignedImageUploadsAction`)**: Replaced `FormData` Server Action image payloads with direct browser-to-Supabase `uploadToSignedUrl()` (bypassing Next.js 1 MB / Vercel 4.5 MB limits) and isolated `src/lib/validations/public-env.ts`.
4. **Homepage Offer Editor & Most Featured Hero Spotlight (`/admin/offers`, `/admin/products`)**: Added dynamic promotional banner & announcement strip editor (`202612020009`) plus one-click **Crown (`Most Featured`)** product pin for the homepage Hero card.
5. **Customer Google OAuth Login (`202612030010`)**: Added `/login`, `/auth/callback`, `/account` (profile + order history), header auth pill, and enforced mandatory Google sign-in before ordering (`/checkout` + `placeCodOrderAction`) while keeping catalog/cart browsing 100% open.

### Phase 11 — Portfolio and Documentation (Completed)
1. **Portfolio Case Study & Technical Docs (`docs/portfolio-showcase.md`)**:
   - Documented short resume/portfolio summary, business problem & solution, Mermaid System Architecture Diagram, complete Mermaid Database ER Diagram, Supabase RLS security breakdown, 6 concrete technical challenges & engineering solutions, screenshot capture checklist (`docs/screenshots/`), V1 known limitations, and V2+ future roadmap (without implementing V2+ scope bloat).
2. **Flagship Project README (`README.md`)**:
   - Upgraded `README.md` with project overview, feature breakdown, Mermaid architecture diagram, security overview, setup/migration/verification scripts (`verify:supabase`, `verify:phase9`), and Phases 0–11 marked complete.

### Final Verification Status
- `npm run verify:supabase` — **Passed** (`All Supabase checks passed.`)
- `npm run verify:phase9` — **Passed (`0` failures; `46` client JS chunks clean, RLS active, checkout idempotency + stock restoration verified, all public/protected HTTP route checks passed)**
- Schema checks: `orders.user_id`, `store_settings.homepage_offer`, `contact_messages` (`service_role` grant), and updated `admin_update_order` — **All OK**
