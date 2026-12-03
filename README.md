# Shikor (শিকড়) — Discover Local Treasures

**বাংলার ঐতিহ্য, আপনার ঘরে** — A production-ready, single-vendor Bangladeshi e-commerce platform for selling GI-tagged traditional sweets, agricultural produce, organic items, handloom textiles, and rural handicrafts nationwide with Cash on Delivery (COD), Google customer login, and a full Admin Portal.

---

## Project Overview & Business Problem

Regional Bangladeshi producers—such as Kushtia's GI *Tiler Khaja* makers, *Cheuria* confectioners, *Kumarkhali* handloom weavers, and artisan craftspeople—often rely on fragmented social-media messaging for nationwide sales, leading to manual pricing mistakes, unverified orders, and poor product discovery.

**Shikor (শিকড়)** solves this with:
- A **Bangla-first storefront** (`Hind Siliguri` + `Inter`) presenting authentic product provenance, pack sizes, ingredients, and transparent nationwide COD delivery charges (`৳70` Inside Dhaka / `৳130` Outside Dhaka).
- **Open product discovery + verified ordering**: Any visitor can browse, search, filter, and manage their cart freely without signing in; Google OAuth sign-in is required before placing an order so every order stays linked to `/account` with live courier tracking.
- A **secure Admin Control Panel** (`/admin`) for inventory, direct Supabase Storage image uploads, categories, coupons, homepage offer banners, Hero Spotlight pinning, and atomic order/courier management.

---

## Key Features

### Storefront (`/`)
- **Homepage Hero Spotlight**: Showcases a dynamic **Most Featured** product pinned from the admin portal (or falls back to seasonal harvest illustration), featured categories, best sellers, new arrivals, and customizable dark-green **Offer Banner** & **Announcement Bar**.
- **Catalog, Search & PDP (`/shop`, `/category/[slug]`, `/search`, `/products/[slug]`)**: URL-synced search, category filter, BDT price range filter, sorting, **numbered pagination (`1, 2, 3...`)**, multi-image gallery, and full product provenance card.
- **Cart & Protected COD Checkout (`/cart`, `/checkout`, `/order-confirmation/[orderNumber]`)**: Persistent `localStorage` cart with server price/stock revalidation, mandatory Google sign-in before checkout, all 8 Bangladesh Divisions / 64 Districts selector, server-validated promo coupons, UUID `idempotency_key` double-submit guard, and tokenized receipts.
- **Customer Google Auth & Account (`/login`, `/account`, `/auth/callback`)**: One-click Google OAuth PKCE login, saved delivery contact profile, and customer order/courier tracking history.
- **Essential Pages & SEO**: `/about`, `/contact` (Zod + rate-limited inquiry storage), `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms`, WhatsApp & social links, Open Graph metadata, `/sitemap.xml`, and `/robots.txt`.

### Admin Portal (`/admin`)
- **Role-Protected Dashboard (`/admin`)**: KPI cards (revenue, orders, active products, pending/delivered counts, low-stock alerts), 6-month sales summary, and recent orders.
- **Product & Category CRUD (`/admin/products`, `/admin/categories`)**: Direct browser-to-Supabase **signed Storage uploads** (`<= 5 MB` JPEG/PNG/WEBP), soft-archive/delete safety, Featured star toggle, and one-click **Crown (`Most Featured`)** pin to the Homepage Hero card.
- **Homepage Offer Editor (`/admin/offers`)**: Live preview editor for top announcement strip, promotional banner copy, promo code badge, CTA destination, visibility toggle, and Hero Spotlight dropdown.
- **Coupons (`/admin/coupons`)**: Percentage (`1–100%` + optional max discount cap) and fixed BDT coupons, minimum order rules, validity windows, and usage limits.
- **Orders, Courier Tracking & Customers (`/admin/orders`, `/admin/customers`)**: Search/date/status filters, atomic `admin_update_order` transitions with audit timeline (`order_status_history`), one-time stock restoration on `cancelled`/`returned`, manual courier consignment entry, and customer directory.
- **Store & Delivery Settings (`/admin/settings/store`, `/admin/settings/delivery`)**: Live store contact/WhatsApp/social URLs and Inside/Outside Dhaka COD charges.

---

## Tech Stack

- **Framework**: Next.js 16.4.6 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript (strict)
- **Styling & UI**: Tailwind CSS v4, shadcn/ui (`base-nova`), Lucide React, `@fontsource/inter`, `@fontsource/hind-siliguri`
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`
- **Backend & Database**: Supabase (PostgreSQL, Auth + Google OAuth, Storage, Row Level Security, `SECURITY DEFINER` RPCs)
- **Hosting & Launch Target**: Vercel + Supabase (`ap-southeast-1`)

---

## Architecture & Database Diagrams

### High-Level Architecture
```mermaid
flowchart LR
  Browser["Customer / Admin Browser"] --> Proxy["Next.js 16 Proxy (src/proxy.ts)<br/>Session Refresh & Route Protection"]
  Proxy --> Store["Storefront Routes<br/>/, /shop, /products, /cart, /login"]
  Proxy --> AuthRoutes["Protected Customer Routes<br/>/checkout, /account"]
  Proxy --> AdminRoutes["Protected Admin Portal<br/>/admin/*"]
  Store -->|Cached Reads| DB["Supabase PostgreSQL + RLS"]
  AuthRoutes -->|Server Actions + RPC| DB
  AdminRoutes -->|requireAdminAction + Signed URLs| Storage["Supabase Storage<br/>product-images & category-images"]
  AdminRoutes --> DB
```

For the full Database ER Diagram, Technical Challenges & Solutions, and Security Review, see:
- [`docs/portfolio-showcase.md`](docs/portfolio-showcase.md)
- [`docs/architecture.md`](docs/architecture.md)
- [`docs/database-plan.md`](docs/database-plan.md)
- [`docs/phase9-audit-report.md`](docs/phase9-audit-report.md)
- [`docs/deployment-guide.md`](docs/deployment-guide.md)

---

## Supabase Security & RLS Model

- **Public (`anon`)**: Read-only `SELECT` on active `categories`, `products`, `product_images`, and `store_settings`. Private tables (`orders`, `order_items`, `coupons`, `profiles`, `addresses`, `contact_messages`) reject `anon` (`42501`).
- **Signed-In Customers (`authenticated`, `role = 'customer'`)**: Google OAuth assigns `'customer'` via `handle_new_user()`. Trigger `prevent_non_admin_role_change()` blocks role self-escalation. Customers can read only their own `profiles` row and `orders` / `order_items` where `orders.user_id = auth.uid()`.
- **Administrators (`profiles.role = 'admin'`)**: Enforced by Next.js `proxy.ts`, `requireAdminPage()`, `requireAdminAction()`, and PostgreSQL `public.is_admin()`.
- **Trusted Pricing & Inventory (`service_role` RPC)**: `place_cod_order` computes prices (`poisha`), coupons, delivery fees, and atomic stock updates exclusively in PostgreSQL.

---

## Repository Structure

```text
├── docs/
│   ├── architecture.md           # Route & modular folder architecture
│   ├── database-plan.md          # Schema & poisha money conventions
│   ├── deployment-guide.md       # Vercel + Supabase production launch guide
│   ├── phase9-audit-report.md    # Security, RLS & performance audit report
│   └── portfolio-showcase.md     # ER diagram, case study & screenshots guide
├── scripts/
│   ├── verify-supabase.mjs       # Phase 4 live DB, RLS & storage check
│   ├── verify-phase9.mjs         # Phase 9 security, bundle, RPC & HTTP suite
│   └── clear-demo-data.mjs       # Safe demo cleanup script
├── supabase/
│   ├── migrations/               # Ordered SQL migrations 0001 through 0010
│   └── seed.sql                  # Optional sample development catalog
└── src/
    ├── app/                      # (store), admin/(protected), auth/callback, sitemap, robots
    ├── components/               # admin, cart, catalog, home, layout, products, store, ui
    ├── lib/                      # actions, constants, services, supabase, utils, validations
    ├── proxy.ts                  # Edge/request session & route access guard
    └── types/                    # Database & domain TypeScript definitions
```

---

## Setup & Verification

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in [`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_STORE_NAME`, `NEXT_PUBLIC_WHATSAPP_NUMBER`](.env.example). Never commit `.env.local`.

3. **Apply Supabase SQL migrations**
   Run `supabase/migrations/202612020001` through `202612030010_customer_google_auth.sql` in chronological order inside **Supabase Dashboard → SQL Editor** (plus enable Google OAuth provider per [`docs/deployment-guide.md`](docs/deployment-guide.md)).

4. **Run local development server**
   ```bash
   npm run dev
   ```

5. **Run full verification suite**
   ```bash
   npx next typegen && npx tsc --noEmit
   npm run lint
   npm run build
   npm run verify:supabase
   npm run verify:phase9
   ```

---

## Screenshots & Presentation

Portfolio screenshots directory and exact desktop/mobile capture guide are documented in [`docs/portfolio-showcase.md#7-portfolio-screenshots-checklist-docsscreenshots`](docs/portfolio-showcase.md).

---

## Known Limitations & Future Roadmap (V2+)

- **V1 Known Limitations**: COD payment only, manual courier tracking updates, in-memory IP rate limiting, and placeholder newsletter UI notice.
- **V2+ Planned Features (Documented Only — Out of V1 Scope)**:
  - bKash / Nagad / SSLCommerz online payment gateways
  - Courier API webhook automation (Steadfast, Pathao, RedX)
  - Verified buyer product reviews & ratings
  - Multi-address shipping book & self-service returns portal
  - Brand collaboration, supplier management & multi-vendor marketplace support
  - Advanced analytics & AI-driven product recommendations

---

## Development Phases

- [x] **Phase 0**: Project Planning and Foundation
- [x] **Phase 1**: Design System and UI Foundation
- [x] **Phase 2**: Homepage
- [x] **Phase 3**: Product Catalog and Product Details
- [x] **Phase 4**: Supabase Database and Backend Integration
- [x] **Phase 5**: Admin Authentication and Dashboard
- [x] **Phase 6**: Cart and Checkout
- [x] **Phase 7**: Order and Courier Management
- [x] **Phase 8**: Additional Essential Features
- [x] **Phase 9**: Testing, Security and Optimization
- [x] **Phase 10**: Deployment and Production Launch (Kushtia Catalog, Direct Uploads, Offer Editor, Hero Spotlight & Google Customer Auth Live)
- [x] **Phase 11**: Portfolio and Documentation
