# Architecture & Route Plan

## 1. Project Identity
- **Storefront**: Single-vendor Bangladeshi agricultural, traditional food, organic, homemade, and regional specialty e-commerce platform.
- **Delivery**: Nationwide Bangladesh courier delivery (manual courier booking in Version 1).
- **Payment**: Cash on Delivery (COD) in Version 1, with schema/service seams ready for future payment gateways (bKash/Nagad/SSLCommerz).
- **Visual Identity**: Premium Dark Forest Green (`#0B1712` background, `#12271D` surface, `#1C3A2A` secondary surface, `#28543B` primary green, `#A5C49B` accent sage, `#E9E5D5` main text, `#A7B3A8` muted text).

---

## 2. Technology Decisions
- **Framework**: Next.js 16.4.6 (App Router, `src/` directory, React 19.3, TypeScript strict mode).
- **Styling & UI**: Tailwind CSS v4 + `shadcn/ui` (`base-nova` preset) + `lucide-react`.
- **Backend Platform**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security). No Prisma, no Auth.js.
- **Validation & Forms**: `zod` + `react-hook-form` + `@hookform/resolvers`.
- **Session Refresh**: Next.js 16 `src/proxy.ts` calling `updateSupabaseSession` from `src/lib/supabase/proxy.ts`.

---

## 3. Folder Structure (`src/` + `supabase/` + `docs/`)
```text
src/
├── app/
│   ├── (store)/            # Customer-facing storefront routes (Phases 1-3, 6, 8)
│   ├── admin/              # Protected admin dashboard routes (Phases 5, 7)
│   ├── api/                # Route handlers (only when Server Actions are insufficient)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── admin/              # Admin tables, forms, KPI cards, order/courier editors
│   ├── cart/               # Cart drawer/page, item row, quantity controls, summary
│   ├── checkout/           # Bangladesh Division/District/Upazila form & COD summary
│   ├── layout/             # Header, Footer, AnnouncementBar, Section containers
│   ├── navigation/         # Desktop nav, mobile drawer, search bar, breadcrumbs
│   ├── products/           # ProductCard, CategoryCard, Gallery, Filters, Grid
│   └── ui/                 # shadcn/ui primitives & design-system extensions
├── hooks/                  # Client hooks (cart store, debounce, media queries)
├── lib/
│   ├── services/           # Isolated data-access & business logic services
│   ├── supabase/           # client.ts, server.ts, admin.ts, proxy.ts
│   ├── utils/              # currency.ts (poisha <-> BDT), formatting helpers
│   └── validations/        # Zod schemas (env, product, category, checkout, coupon)
├── proxy.ts                # Next.js 16 request proxy for Supabase session refresh
└── types/
    └── database.ts         # Supabase PostgreSQL TypeScript types
supabase/
├── migrations/             # Ordered SQL schema, RLS, RPC, and storage migrations
└── seed.sql                # Development seed data (categories & sample products)
docs/
├── architecture.md
└── database-plan.md
```

---

## 4. Planned Application Routes

### Customer-Facing (`(store)`)
| Route | Description | Phase |
| :--- | :--- | :--- |
| `/` | Homepage (hero, featured categories, best sellers, new arrivals, story, trust) | Phase 2 |
| `/shop` | All products with search, category/price filters, sort, pagination | Phase 3 |
| `/category/[slug]` | Category-scoped product listing | Phase 3 |
| `/products/[slug]` | Product detail page (gallery, price, stock, origin, shelf-life, add to cart) | Phase 3 |
| `/search` | Search results page | Phase 3 |
| `/cart` | Shopping cart review & quantity management | Phase 6 |
| `/checkout` | Guest COD checkout with Bangladesh location fields & coupon support | Phase 6 |
| `/order-confirmation/[orderNumber]` | Safe order confirmation summary | Phase 6–7 |
| `/about`, `/contact`, `/faq` | Trust & informational pages | Phase 8 |
| `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms` | Store policy pages | Phase 8 |

### Admin Dashboard (`/admin`)
| Route | Description | Phase |
| :--- | :--- | :--- |
| `/admin/login` | Admin sign-in page (Supabase Auth, no public sign-up) | Phase 5 |
| `/admin` | Dashboard overview (KPIs, low-stock alerts, recent orders) | Phase 5 |
| `/admin/products` | Product list, active/featured toggles, delete/archive | Phase 5 |
| `/admin/products/new` | Add product + multi-image upload | Phase 5 |
| `/admin/products/[id]/edit` | Edit product & images | Phase 5 |
| `/admin/categories` | Category CRUD + sort order + image upload | Phase 5 |
| `/admin/orders` | Order list, status filter, search by order # / phone | Phase 7 |
| `/admin/orders/[id]` | Order details, status transition, manual courier entry | Phase 7 |
| `/admin/customers` | Customer directory derived from orders (admin-only) | Phase 5 |
| `/admin/coupons` | Coupon CRUD (fixed/percentage, limits, validity dates) | Phase 8 |
| `/admin/settings/delivery` | Inside/outside Dhaka & default delivery charges, free threshold | Phase 5 |
| `/admin/settings/store` | Store name, contact info, social links, logo | Phase 5 |

---

## 5. Authentication & Authorization Strategy
1. **Admin-only auth in Version 1**: Public registration is disabled for admin accounts. The initial admin user is created manually in Supabase Auth and granted `role = 'admin'` in `public.profiles` via SQL/seed.
2. **Multi-layer enforcement**:
   - **Proxy (`src/proxy.ts`)**: Refreshes Supabase SSR session cookies on every request and redirects unauthenticated `/admin/*` requests (except `/admin/login`) to `/admin/login` (activated in Phase 5).
   - **Server Components & Layouts**: `src/app/admin/(protected)/layout.tsx` verifies `supabase.auth.getUser()` and checks `profiles.role === 'admin'` in the database before rendering any admin UI.
   - **Server Actions / Route Handlers**: Every privileged mutation re-checks the authenticated user and `profiles.role === 'admin'` on the server.
   - **PostgreSQL RLS**: Even if an endpoint were misconfigured, RLS enforces `is_admin()` (`EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')`) at the database level.
3. **Key Hygiene**: `SUPABASE_SERVICE_ROLE_KEY` is only read inside `src/lib/supabase/admin.ts` (server-only) and never exposed to client bundles.

---

## 6. Future Extensibility (Without Overbuilding Version 1)
- `profiles.role` already supports `'customer'` alongside `'admin'` so customer accounts & saved addresses can be enabled later without breaking migrations.
- `orders.payment_method` and `orders.payment_status` allow future gateways (`bkash`, `nagad`, `sslcommerz`) alongside `'cod'`.
- `products` and `categories` use isolated service functions (`src/lib/services/`), making it straightforward to add an optional `vendor_id` or `brand_id` column in Version 2.
