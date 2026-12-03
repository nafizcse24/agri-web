# Shikor (শিকড়) — Deployment & Production Launch Guide

This guide prepares **Shikor (শিকড়)** for production deployment on **Vercel** + **Supabase** with all demo data cleared.

---

## 1. Environment Variable Checklist

Set these exact environment variables in **Vercel → Project Settings → Environment Variables** (never commit `.env.local` to Git):

| Variable | Visibility | Notes |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Your live production URL (e.g. `https://shikor.com`) — used for `metadataBase`, Open Graph, `sitemap.xml`, and `robots.txt` |
| `NEXT_PUBLIC_STORE_NAME` | Public | `Shikor (শিকড়)` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Optional fallback BD WhatsApp number (e.g. `88017XXXXXXXX`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase Project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase Publishable / Anon key (safe for browser/SSR) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret (Server-only)** | Supabase Service Role / Secret key — required for `place_cod_order` Server Action, `/order-confirmation/[orderNumber]`, and `/contact` submissions. Never prefix with `NEXT_PUBLIC_`. |

Reference template: [`.env.example`](../.env.example).

---

## 2. Supabase Production Database & Storage Setup

1. Create a production Supabase project in the nearest region (e.g., `ap-southeast-1` Singapore for low Bangladesh latency).
2. Run all migrations in **exact chronological order** via **Supabase Dashboard → SQL Editor** (or Supabase CLI):
   1. `supabase/migrations/202612020001_initial_schema.sql`
   2. `supabase/migrations/202612020002_rls_policies.sql`
   3. `supabase/migrations/202612020003_storage_buckets.sql`
   4. `supabase/migrations/202612020004_security_and_grants_fixes.sql`
   5. `supabase/migrations/202612020005_delivery_charges_split.sql`
   6. `supabase/migrations/202612020006_phase6_cod_checkout_rpc.sql`
   7. `supabase/migrations/202612020007_phase7_order_management_rpc.sql`
   8. `supabase/migrations/202612020008_phase8_contact_messages.sql`
   9. `supabase/migrations/202612020009_phase10_homepage_offer.sql`
   10. `supabase/migrations/202612030010_customer_google_auth.sql`
3. **Important SQL Note**:
   - Do **NOT** run `supabase/seed.sql` if launching with a clean product catalog (use only the core store taxonomy + `store_settings`, or create categories/products cleanly in `/admin`).
   - If you already ran older versions of `0007` or `0008` in dev/staging, re-run updated `202612020007_phase7_order_management_rpc.sql` and `202612020008_phase8_contact_messages.sql` so `COALESCE(auth.role(), '') <> 'service_role'` and `GRANT ALL ON TABLE public.contact_messages TO service_role` are applied.
4. **Verify Storage Buckets**:
   - Confirm `product-images` and `category-images` exist and are public-read with admin-only write/delete policies.
5. **Backups & Recovery**:
   - Enable daily automated PostgreSQL backups in Supabase (Pro plan supports PITR / daily snapshots; on Free tier, export periodic schema + data dumps via `pg_dump`).

---

## 3. Initial Admin Setup (Secure)

1. In **Supabase Dashboard → Authentication → Users**, click **Add User** (confirm email immediately).
2. Copy the created user's UUID and promote them in **SQL Editor**:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', full_name = 'Shikor Admin'
   WHERE id = '<ADMIN_USER_UUID>';
   ```
   *(Direct non-admin role self-escalation is blocked by trigger `prevent_non_admin_role_change()`.)*
3. Log in at `/admin/login` and configure:
   - `/admin/settings/store`: Official contact phone, support email, WhatsApp number, Facebook/Instagram URLs, and dispatch hub address.
   - `/admin/settings/delivery`: Confirm Inside Dhaka (`৳70`) and Outside Dhaka (`৳130`) COD charges.
   - `/admin/categories` & `/admin/products/new`: Add real store categories and initial inventory with uploaded product images.

---

## 4. Deploy to Vercel & Custom Domain

1. Push repository to GitHub (`main` branch).
2. Import the GitHub repo in **Vercel → Add New Project**.
3. Framework preset: **Next.js** (build command `npm run build`, install `npm install`).
4. Add all environment variables from Section 1.
5. Deploy and attach your custom domain under **Project Settings → Domains** (Vercel provisions HTTPS/TLS certificates automatically).
6. Update Supabase **Authentication → URL Configuration**:
   - Set **Site URL** to `https://your-domain.com`
   - Add `https://your-domain.com/**` to Redirect URLs.

---

## 5. Pre-Launch & Post-Deploy Smoke Test Checklist

Run locally before pushing:
```bash
npx next typegen && npx tsc --noEmit
npm run lint
npm run build
npm run verify:supabase
npm run verify:phase9
```

Verify on the live production URL after deploy:
- [ ] `https://your-domain.com/` loads clean storefront with HTTPS
- [ ] `https://your-domain.com/sitemap.xml` and `/robots.txt` return valid XML/text pointing to your production domain
- [ ] `/admin` redirects unauthenticated requests to `/admin/login`
- [ ] Admin login works and uploading a test product image to `product-images` displays cleanly on `/shop` & `/products/[slug]`
- [ ] Guest COD checkout calculates Inside Dhaka (`৳70`) / Outside Dhaka (`৳130`), validates coupons, prevents double submission, and lands on `/order-confirmation/[orderNumber]?token=...`
- [ ] Admin status transition updates courier tracking on `/order-confirmation/[orderNumber]` and cancellation restores product stock cleanly
- [ ] Submitting `/contact` stores an entry in `contact_messages` (verify after applying updated Migration `008`)
