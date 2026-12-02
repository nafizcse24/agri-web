# Database & Supabase Security Plan

## 1. Core Conventions
- **Primary Keys**: `UUID` (`gen_random_uuid()`).
- **Money Representation**: All monetary amounts are stored as **integer `poisha`** (`1 BDT = 100 poisha`, e.g., `৳450` = `45000`). No floating-point (`float`/`double`) columns for money.
- **Timestamps**: `TIMESTAMPTZ NOT NULL DEFAULT now()`, with an `update_updated_at_column()` trigger on mutable tables.
- **Slugs & Codes**: Unique indexes on `categories.slug`, `products.slug`, `orders.order_number`, and `coupons.code`.

---

## 2. Planned Tables (9 Tables)

1. **`profiles`**
   - `id` (`UUID`, PK, references `auth.users(id) ON DELETE CASCADE`)
   - `full_name` (`TEXT`)
   - `phone` (`TEXT`)
   - `role` (`TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer'))`)
   - `created_at`, `updated_at`

2. **`categories`**
   - `id` (`UUID`, PK)
   - `name` (`TEXT NOT NULL`)
   - `slug` (`TEXT NOT NULL UNIQUE`)
   - `description` (`TEXT`)
   - `image_url` (`TEXT`)
   - `is_active` (`BOOLEAN NOT NULL DEFAULT true`)
   - `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
   - `created_at`, `updated_at`

3. **`products`**
   - `id` (`UUID`, PK)
   - `category_id` (`UUID REFERENCES categories(id) ON DELETE SET NULL`)
   - `name` (`TEXT NOT NULL`)
   - `slug` (`TEXT NOT NULL UNIQUE`)
   - `short_description` (`TEXT`)
   - `description` (`TEXT`)
   - `regular_price_poisha` (`INTEGER NOT NULL CHECK (regular_price_poisha >= 0)`)
   - `discount_price_poisha` (`INTEGER CHECK (discount_price_poisha IS NULL OR (discount_price_poisha >= 0 AND discount_price_poisha <= regular_price_poisha))`)
   - `stock_quantity` (`INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)`)
   - `sku` (`TEXT`)
   - `unit_label` (`TEXT NOT NULL`, e.g., `kg`, `gram`, `litre`, `piece`, `pack`)
   - `weight_or_size` (`TEXT`)
   - `origin_location` (`TEXT`)
   - `ingredients` (`TEXT`)
   - `shelf_life` (`TEXT`)
   - `expiry_information` (`TEXT`)
   - `storage_instructions` (`TEXT`)
   - `is_featured` (`BOOLEAN NOT NULL DEFAULT false`)
   - `is_active` (`BOOLEAN NOT NULL DEFAULT true`)
   - `created_at`, `updated_at`

4. **`product_images`**
   - `id` (`UUID`, PK)
   - `product_id` (`UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`)
   - `image_url` (`TEXT NOT NULL`)
   - `alt_text` (`TEXT`)
   - `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
   - `created_at`

5. **`addresses`** (optional for guest checkout in V1; ready for customer accounts later)
   - `id` (`UUID`, PK)
   - `user_id` (`UUID REFERENCES auth.users(id) ON DELETE CASCADE`)
   - `recipient_name` (`TEXT NOT NULL`)
   - `phone` (`TEXT NOT NULL`)
   - `division` (`TEXT NOT NULL`)
   - `district` (`TEXT NOT NULL`)
   - `upazila` (`TEXT NOT NULL`)
   - `full_address` (`TEXT NOT NULL`)
   - `created_at`

6. **`orders`**
   - `id` (`UUID`, PK)
   - `order_number` (`TEXT NOT NULL UNIQUE`, e.g., `BH-20261202-0001`)
   - `customer_name` (`TEXT NOT NULL`)
   - `customer_phone` (`TEXT NOT NULL`)
   - `division` (`TEXT NOT NULL`)
   - `district` (`TEXT NOT NULL`)
   - `upazila` (`TEXT NOT NULL`)
   - `delivery_address` (`TEXT NOT NULL`)
   - `customer_note` (`TEXT`)
   - `subtotal_poisha` (`INTEGER NOT NULL CHECK (subtotal_poisha >= 0)`)
   - `discount_total_poisha` (`INTEGER NOT NULL DEFAULT 0 CHECK (discount_total_poisha >= 0)`)
   - `delivery_charge_poisha` (`INTEGER NOT NULL DEFAULT 0 CHECK (delivery_charge_poisha >= 0)`)
   - `grand_total_poisha` (`INTEGER NOT NULL CHECK (grand_total_poisha >= 0)`)
   - `payment_method` (`TEXT NOT NULL DEFAULT 'cod'`)
   - `payment_status` (`TEXT NOT NULL DEFAULT 'pending'`)
   - `order_status` (`TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending','confirmed','processing','shipped','delivered','cancelled','returned'))`)
   - `courier_name` (`TEXT`)
   - `consignment_id` (`TEXT`)
   - `tracking_url` (`TEXT`)
   - `shipped_at`, `delivered_at` (`TIMESTAMPTZ`)
   - `admin_note` (`TEXT`)
   - `stock_restored` (`BOOLEAN NOT NULL DEFAULT false`) — ensures idempotent stock restoration on cancel/return
   - `created_at`, `updated_at`

7. **`order_items`**
   - `id` (`UUID`, PK)
   - `order_id` (`UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE`)
   - `product_id` (`UUID REFERENCES products(id) ON DELETE SET NULL`)
   - `product_name_snapshot` (`TEXT NOT NULL`)
   - `product_slug_snapshot` (`TEXT`)
   - `unit_price_snapshot_poisha` (`INTEGER NOT NULL`)
   - `quantity` (`INTEGER NOT NULL CHECK (quantity > 0)`)
   - `line_total_poisha` (`INTEGER NOT NULL`)
   - `unit_label_snapshot` (`TEXT NOT NULL`)
   - `created_at`

8. **`coupons`**
   - `id` (`UUID`, PK)
   - `code` (`TEXT NOT NULL UNIQUE`)
   - `discount_type` (`TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed'))`)
   - `discount_value` (`INTEGER NOT NULL CHECK (discount_value > 0)`) — percentage (1-100) or fixed poisha
   - `minimum_order_amount_poisha` (`INTEGER NOT NULL DEFAULT 0`)
   - `maximum_discount_poisha` (`INTEGER`)
   - `usage_limit` (`INTEGER`)
   - `used_count` (`INTEGER NOT NULL DEFAULT 0`)
   - `starts_at`, `expires_at` (`TIMESTAMPTZ`)
   - `is_active` (`BOOLEAN NOT NULL DEFAULT true`)
   - `created_at`

9. **`store_settings`**
   - `id` (`UUID`, PK)
   - `store_name` (`TEXT NOT NULL`)
   - `logo_url` (`TEXT`)
   - `contact_phone`, `contact_email`, `address` (`TEXT`)
   - `default_delivery_charge_poisha` (`INTEGER NOT NULL DEFAULT 12000`)
   - `inside_dhaka_delivery_charge_poisha` (`INTEGER`)
   - `outside_dhaka_delivery_charge_poisha` (`INTEGER`)
   - `free_delivery_threshold_poisha` (`INTEGER`)
   - `updated_at`

---

## 3. Atomic Transactions & Inventory Safety
- **Order Placement (`place_cod_order` RPC / trusted server transaction)**:
  1. Lock requested `products` rows (`SELECT ... FOR UPDATE`) to prevent race conditions.
  2. Verify `is_active = true` and `stock_quantity >= requested_quantity`.
  3. Compute `unit_price_poisha = COALESCE(discount_price_poisha, regular_price_poisha)` from DB (never trust client prices).
  4. Validate coupon (if provided) and compute discount + server-side delivery charge from `store_settings`.
  5. Insert `orders`, insert `order_items` snapshots, decrement `products.stock_quantity`, and increment `coupons.used_count` atomically.
- **Order Cancellation / Return (`update_order_status_safe` RPC)**:
  - Validate allowed status transitions.
  - Only restore stock when transitioning to `cancelled` (or `returned` when configured) **and** `orders.stock_restored = false`, then set `stock_restored = true` in the same transaction to prevent duplicate restoration.

---

## 4. Row Level Security (RLS) Matrix
Helper function: `public.is_admin()` (`SECURITY DEFINER`, `SET search_path = public`) checking `EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')`.

| Table | Anonymous / Public | Authenticated Non-Admin | Admin (`is_admin()`) |
| :--- | :--- | :--- | :--- |
| `profiles` | None | `SELECT` own row only (cannot escalate `role`) | Full `SELECT`/`UPDATE` |
| `categories` | `SELECT` where `is_active = true` | `SELECT` where `is_active = true` | Full CRUD |
| `products` | `SELECT` where `is_active = true` | `SELECT` where `is_active = true` | Full CRUD |
| `product_images` | `SELECT` for active products | `SELECT` for active products | Full CRUD |
| `addresses` | None | Own rows (`user_id = auth.uid()`) | Full `SELECT` |
| `orders` | None (created via trusted server/RPC) | None | Full CRUD |
| `order_items` | None (created via trusted server/RPC) | None | Full CRUD |
| `coupons` | None (validated server-side during checkout) | None | Full CRUD |
| `store_settings` | `SELECT` public storefront fields | `SELECT` | Full CRUD |

---

## 5. Supabase Storage Buckets
- **`product-images`** (Public read, Admin-only upload/update/delete; MIME whitelist: `image/jpeg`, `image/png`, `image/webp`; max 5 MB).
- **`category-images`** (Public read, Admin-only upload/update/delete; MIME whitelist: `image/jpeg`, `image/png`, `image/webp`; max 5 MB).
