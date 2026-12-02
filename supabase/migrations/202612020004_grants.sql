-- ============================================================
-- Shikor (শিকড়) — Phase 4 Migration 004: Schema & Table Grants
-- ============================================================
-- PostgreSQL requires explicit role GRANTs in addition to RLS policies.
-- RLS policies in 0002_rls_and_security.sql continue to enforce row-level access.
-- ============================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public storefront read-only grants for anonymous visitors (enforced by RLS)
GRANT SELECT ON
  public.categories,
  public.products,
  public.product_images,
  public.store_settings
TO anon;

-- Authenticated role grants (strictly filtered by RLS policies, e.g. is_admin())
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.categories,
  public.products,
  public.product_images,
  public.addresses,
  public.orders,
  public.order_items,
  public.coupons,
  public.store_settings
TO authenticated;

-- Service role full access for trusted server-side operations
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

-- Allow RLS policy helper execution
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
