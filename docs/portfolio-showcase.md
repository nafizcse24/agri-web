# Shikor (শিকড়) — Portfolio Case Study & Technical Documentation

> **বাংলার ঐতিহ্য, আপনার ঘরে · Discover Local Treasures**  
> A production-ready Bangladeshi regional specialty, traditional food, agricultural produce, and handicraft e-commerce platform built with Next.js 16 App Router, TypeScript, Tailwind CSS v4, and Supabase.

---

## 1. Short Project Description (Portfolio / Resume Summary)

**Shikor (শিকড়)** is a full-stack bilingual (Bangla-first + English) single-vendor e-commerce web application connecting rural Bangladeshi producers—starting with Kushtia GI products like *Tiler Khaja*, *Shonpapri*, *Nakshi Kantha*, *Kumarkhali Gamcha*, and farm goods—with nationwide Cash on Delivery (COD) fulfillment across all 8 divisions and 64 districts. Built on Next.js 16 (`Cache Components` + `Partial Prerendering`), Supabase PostgreSQL with Row Level Security (RLS), atomic SQL checkout RPCs, Google OAuth customer authentication, and a protected Admin Portal with direct signed Storage uploads, Hero Spotlight management, and live promotional offer editing.

---

## 2. Business Problem & Solution

- **Problem**: Authentic regional products in Bangladesh (GI-tagged sweets, raw forest honey, handloom cotton, farm staples, rural crafts) face fragmented distribution, inconsistent quality presentation, and lack trustworthy nationwide e-commerce workflows with reliable COD verification and clear Bangla/English product provenance.
- **Solution**:
  - **Trust-first Storefront**: Crisp White, Dark Green, Harvest Orange, and Heritage Red storefront showcasing origin, weight/pack variants, ingredients, shelf life, and transparent delivery charges (`৳70` Inside Dhaka / `৳130` Outside Dhaka).
  - **Open Browsing, Verified Ordering**: Visitors browse products, filter categories, search, and manage carts freely without friction; signing in via Google OAuth is enforced right before checkout so every order is tied to a verified account with order history and live courier tracking under `/account`.
  - **Operator-Ready Admin Portal**: Single-vendor team manages categories, multi-image product uploads, inventory, coupons, homepage offers, hero spotlight pin, customer directory, and manual courier consignment tracking from one secure portal.

---

## 3. System Architecture Diagram

```mermaid
flowchart LR
  U["Customer / Visitor Browser"] -->|HTTPS| P["Next.js 16 Proxy<br/>(src/proxy.ts)<br/>Session Refresh & Route Gates"]
  A["Admin Browser"] -->|HTTPS| P

  P -->|Public Storefront<br/>/, /shop, /products, /cart| RSC["Next.js App Router<br/>Cache Components + PPR"]
  P -->|Protected Customer<br/>/checkout, /account| RSC
  P -->|Protected Admin<br/>/admin/*| RSC

  RSC -->|Cached Reads<br/>cacheTag: catalog, store-settings| SB["Supabase PostgreSQL + RLS"]
  RSC -->|Server Actions + Zod<br/>place_cod_order, admin_update_order| SB
  U -->|Google OAuth PKCE| Auth["Supabase Auth<br/>(/auth/callback)"]
  Auth --> SB

  A -->|1. Mint Signed URL<br/>requireAdminAction| SA["Server Action<br/>createSignedImageUploadsAction"]
  A -->|2. Direct Upload<br/>uploadToSignedUrl <= 5MB| ST["Supabase Storage<br/>product-images / category-images"]
  ST -->|Public CDN URL| U
```

---

## 4. Database ER Diagram

```mermaid
erDiagram
  PROFILES {
    uuid id PK
    text full_name
    text phone
    text role "admin | customer"
    timestamptz created_at
  }
  CATEGORIES {
    uuid id PK
    text name
    text name_bn
    text slug UK
    text image_url
    int sort_order
    boolean is_active
  }
  PRODUCTS {
    uuid id PK
    uuid category_id FK
    text name
    text name_bn
    text slug UK
    int regular_price_poisha
    int discount_price_poisha
    int effective_price_poisha "GENERATED"
    int stock_quantity
    text sku
    boolean is_featured
    boolean is_best_seller
    boolean is_active
  }
  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text image_url
    int sort_order
  }
  ORDERS {
    uuid id PK
    text order_number UK
    uuid user_id FK "auth.users nullable"
    text customer_name
    text customer_phone
    text division
    text district
    int subtotal_poisha
    int discount_total_poisha
    int delivery_charge_poisha
    int grand_total_poisha
    text order_status
    text courier_name
    text consignment_id
    uuid idempotency_key UK
    uuid confirmation_token
    boolean stock_restored
  }
  ORDER_ITEMS {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    text product_name_snapshot
    int unit_price_snapshot_poisha
    int quantity
    int line_total_poisha
  }
  ORDER_STATUS_HISTORY {
    uuid id PK
    uuid order_id FK
    text from_status
    text to_status
    uuid changed_by FK
    text note
  }
  COUPONS {
    uuid id PK
    text code UK
    text discount_type "percentage | fixed"
    int discount_value
    int minimum_order_amount_poisha
    int usage_limit
    int used_count
    boolean is_active
  }
  STORE_SETTINGS {
    uuid id PK
    text store_name
    int inside_dhaka_delivery_charge_poisha
    int outside_dhaka_delivery_charge_poisha
    text announcement_text
    jsonb homepage_offer
  }
  CONTACT_MESSAGES {
    uuid id PK
    text name
    text phone
    text subject
    text message
    text status
  }

  CATEGORIES ||--o{ PRODUCTS : "has"
  PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
  PROFILES ||--o{ ORDERS : "places"
  ORDERS ||--|{ ORDER_ITEMS : "contains"
  PRODUCTS ||--o{ ORDER_ITEMS : "referenced_in"
  ORDERS ||--o{ ORDER_STATUS_HISTORY : "tracks"
```

---

## 5. Supabase RLS & Security Overview

1. **Money & Checkout Integrity (`poisha` + Server RPC)**:
   - All prices are stored in integer **poisha** (`1 BDT = 100 poisha`) to eliminate floating-point rounding drift.
   - `place_cod_order` (`SECURITY DEFINER`, executable exclusively by `service_role`) re-queries live product prices, locks product rows in deterministic UUID order (`FOR UPDATE`), verifies stock, applies coupon rules & `usage_limit`, computes Inside/Outside Dhaka delivery fees from `store_settings`, assigns server-verified `user_id`, and returns a UUID `confirmation_token`.
2. **Role Escalation Prevention**:
   - Trigger `trg_profiles_guard_role` (`prevent_non_admin_role_change`) blocks any non-admin JWT from altering `profiles.role`. Every admin query/action verifies `profiles.role === 'admin'` on the server (`requireAdminPage` / `requireAdminAction`) and via SQL `public.is_admin()`.
3. **Strict Table RLS Isolation**:
   - Anonymous visitors (`anon`) can `SELECT` only active `categories`, `products`, `product_images`, and `store_settings`. `orders`, `order_items`, `coupons`, `profiles`, `addresses`, and `contact_messages` deny `anon` (`42501`).
   - Authenticated Google customers (`role = 'customer'`) can read only their own `profiles` row and `SELECT` orders/items matching `orders.user_id = auth.uid()`.
4. **Abuse & Payload Guards**:
   - Sliding-window IP rate limiter ([`rate-limit.ts`](../src/lib/utils/rate-limit.ts)) protects `/admin/login`, coupon previews, checkout submission, and `/contact` (plus honeypot).
   - Order receipts require matching `(order_number, confirmation_token)` UUID pairs to prevent IDOR order enumeration.

---

## 6. Technical Challenges & Solutions

| Challenge | Engineering Solution |
| :--- | :--- |
| **1 MB Next.js / 4.5 MB Vercel Payload Limit Blocking Product Images** | Replaced `FormData` binary relays with server-authorized signed uploads (`createSignedImageUploadsAction` -> `uploadToSignedUrl` directly from browser to Supabase Storage) while validating MIME (`JPEG/PNG/WEBP`), `5 MB` max size, and trusted bucket URLs on save. |
| **Double Checkout Clicks & Race Conditions Under Concurrent Orders** | Implemented deterministic row locking (`FOR UPDATE`), server-side subtotal/coupon calculation, and a `UUID` `idempotency_key` column inside `place_cod_order` so retries return the original order without deducting stock twice. |
| **Idempotent Stock Restoration on Cancelled/Returned Orders** | Added `stock_restored` boolean guard and `order_status_history` audit trail inside `admin_update_order` RPC, guaranteeing stock is restored strictly once across valid state transitions. |
| **Slow SSR Latency on Catalog Search & Admin Sub-routes** | Cached active catalog snapshot (`cacheTag("catalog")`) and store settings (`cacheTag("store-settings")`) under Next.js 16 `"use cache"`, memoized `getVerifiedAdmin()` with React `cache()`, and bypassed `auth.getUser()` on anonymous storefront hits in `proxy.ts` — reducing warm SSR responses to `5ms–38ms`. |
| **Google Customer Auth vs. Admin Separation** | Reused Supabase PKCE Google OAuth (`/auth/callback`) for customers with automatic `'customer'` role assignment (`handle_new_user`), enforced mandatory login on `/checkout` & `placeCodOrderAction` while leaving catalog browsing open, and gated `/admin/*` strictly behind `profiles.role === 'admin'`. |
| **Accidental `service_role` Reference in Client Chunks** | Automated chunk scanner in `scripts/verify-phase9.mjs` caught an env-module import pulling server schema strings into client bundles; isolated `src/lib/validations/public-env.ts` so `46/46` client JS chunks have zero server-key references. |

---

## 7. Portfolio Screenshots Checklist (`docs/screenshots/`)

Capture the live production site (desktop `1440×900` and mobile `390×844`) and place PNG/WebP files in `docs/screenshots/` matching these filenames:

| # | Shot | Recommended Route & State | Target Filename |
| :--- | :--- | :--- | :--- |
| 1 | **Desktop Homepage** | `/` (`1440×900`) showing Hero Spotlight product + Offer Banner | `docs/screenshots/01-home-desktop.png` |
| 2 | **Mobile Homepage** | `/` (`390×844`) showing Bangla typography, drawer & product cards | `docs/screenshots/02-home-mobile.png` |
| 3 | **Shop & Catalog Filters** | `/shop` with category/search/sort & numbered pagination | `docs/screenshots/03-shop-catalog.png` |
| 4 | **Product Detail Page** | `/products/kushtia-gi-tiler-khaja` with photos, specs & BDT price | `docs/screenshots/04-product-detail.png` |
| 5 | **Cart & Checkout (COD)** | `/checkout` showing Bangladesh Division/District + ৳70/৳130 delivery | `docs/screenshots/05-checkout-cod.png` |
| 6 | **Admin Overview Dashboard** | `/admin` KPIs, revenue chart & low-stock alerts | `docs/screenshots/06-admin-dashboard.png` |
| 7 | **Admin Product & Spotlight Control** | `/admin/products` showing Kushtia catalog, images & Crown spotlight | `docs/screenshots/07-admin-products.png` |
| 8 | **Admin Order & Courier Editor** | `/admin/orders/[id]` showing status timeline & courier consignment form | `docs/screenshots/08-admin-orders.png` |

---

## 8. Known Limitations (Version 1 Scope)

1. **Cash on Delivery (COD) Only**: Online payment gateways are deferred to V2.
2. **Manual Courier Tracking**: Consignment IDs and tracking URLs are entered by admins rather than synced via courier webhooks.
3. **Single-Instance Rate Limiter**: Sliding-window rate limiting lives in Node process memory; distributed multi-region edge throttling can replace `rate-limit.ts` with Redis/Upstash later.
4. **Placeholder Newsletter UI**: `NewsletterSection` honestly notifies users that mailing-list automation is not connected yet and links to `/contact`.

---

## 9. Future Roadmap (V2+ — Intentionally Excluded from V1)

- **Online Payment Gateways**: bKash, Nagad, Rocket, and SSLCommerz tokenized checkout + automated refund webhooks.
- **Courier API Integration**: Automated parcel booking and live webhook status sync (Steadfast, Pathao, RedX).
- **Verified Customer Reviews & Ratings**: Moderated product reviews restricted to verified delivered orders.
- **Saved Multi-Address Book & Self-Service Returns**: Full saved shipping address manager and return RMA portal under `/account`.
- **Supplier Management & Brand Collaborations**: Producer batch cost tracking, payout statements, and co-branded harvest drops.
- **Multi-Vendor Marketplace Mode**: Independent artisan storefronts with commission rules (if expanding beyond single-vendor).
- **Advanced Analytics & AI Recommendations**: Cohort retention dashboards and personalized product recommendations.
