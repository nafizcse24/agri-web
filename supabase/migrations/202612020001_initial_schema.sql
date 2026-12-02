-- ============================================================
-- Shikor (শিকড়) — Phase 4 Migration 001: Initial Schema
-- ============================================================
-- Monetary convention: integer poisha (1 BDT = 100 poisha).
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_active_sort
  ON public.categories (is_active, sort_order, name);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  description TEXT,
  regular_price_poisha INTEGER NOT NULL CHECK (regular_price_poisha >= 0),
  discount_price_poisha INTEGER CHECK (
    discount_price_poisha IS NULL
    OR (discount_price_poisha >= 0 AND discount_price_poisha <= regular_price_poisha)
  ),
  effective_price_poisha INTEGER GENERATED ALWAYS AS (
    COALESCE(discount_price_poisha, regular_price_poisha)
  ) STORED,
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  sku TEXT,
  unit_label TEXT NOT NULL DEFAULT 'piece',
  weight_or_size TEXT,
  origin_location TEXT,
  ingredients TEXT,
  shelf_life TEXT,
  expiry_information TEXT,
  storage_instructions TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_best_seller BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_active_created
  ON public.products (is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category_active
  ON public.products (category_id, is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured_active
  ON public.products (is_featured, is_active);
CREATE INDEX IF NOT EXISTS idx_products_best_seller_active
  ON public.products (is_best_seller, is_active);
CREATE INDEX IF NOT EXISTS idx_products_effective_price_active
  ON public.products (is_active, effective_price_poisha);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. product_images
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_sort
  ON public.product_images (product_id, sort_order);

-- 5. addresses (ready for customer accounts in future versions)
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  upazila TEXT NOT NULL,
  full_address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id
  ON public.addresses (user_id);

-- 6. orders
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  upazila TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  customer_note TEXT,
  subtotal_poisha INTEGER NOT NULL CHECK (subtotal_poisha >= 0),
  discount_total_poisha INTEGER NOT NULL DEFAULT 0 CHECK (discount_total_poisha >= 0),
  delivery_charge_poisha INTEGER NOT NULL DEFAULT 0 CHECK (delivery_charge_poisha >= 0),
  grand_total_poisha INTEGER NOT NULL CHECK (grand_total_poisha >= 0),
  payment_method TEXT NOT NULL DEFAULT 'cod' CHECK (payment_method IN ('cod')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')
  ),
  courier_name TEXT,
  consignment_id TEXT,
  tracking_url TEXT,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  admin_note TEXT,
  stock_restored BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_status_created
  ON public.orders (order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone
  ON public.orders (customer_phone);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. order_items (preserving product & price snapshots)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  product_slug_snapshot TEXT,
  unit_price_snapshot_poisha INTEGER NOT NULL CHECK (unit_price_snapshot_poisha >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_poisha INTEGER NOT NULL CHECK (line_total_poisha >= 0),
  unit_label_snapshot TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items (order_id);

-- 8. coupons
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  minimum_order_amount_poisha INTEGER NOT NULL DEFAULT 0 CHECK (minimum_order_amount_poisha >= 0),
  maximum_discount_poisha INTEGER CHECK (maximum_discount_poisha IS NULL OR maximum_discount_poisha >= 0),
  usage_limit INTEGER CHECK (usage_limit IS NULL OR usage_limit > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupons_active_code
  ON public.coupons (code, is_active);

-- 9. store_settings
CREATE TABLE IF NOT EXISTS public.store_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name TEXT NOT NULL DEFAULT 'Shikor (শিকড়)',
  store_name_bn TEXT NOT NULL DEFAULT 'শিকড়',
  logo_url TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  whatsapp_number TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  address TEXT,
  default_delivery_charge_poisha INTEGER NOT NULL DEFAULT 12000 CHECK (default_delivery_charge_poisha >= 0),
  inside_dhaka_delivery_charge_poisha INTEGER CHECK (inside_dhaka_delivery_charge_poisha IS NULL OR inside_dhaka_delivery_charge_poisha >= 0),
  outside_dhaka_delivery_charge_poisha INTEGER CHECK (outside_dhaka_delivery_charge_poisha IS NULL OR outside_dhaka_delivery_charge_poisha >= 0),
  free_delivery_threshold_poisha INTEGER CHECK (free_delivery_threshold_poisha IS NULL OR free_delivery_threshold_poisha >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
