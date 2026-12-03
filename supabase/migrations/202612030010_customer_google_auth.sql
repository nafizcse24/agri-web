-- ============================================================
-- Shikor (শিকড়) — Customer Google Account Login & Order Linking
-- ============================================================

-- 1. Link optional authenticated user_id to orders (Guest checkout still passes NULL)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_user_id
  ON public.orders (user_id, created_at DESC);

-- 2. Allow signed-in Google/authenticated customers to read ONLY their own orders & items
DROP POLICY IF EXISTS "Customers can view own orders" ON public.orders;
CREATE POLICY "Customers can view own orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Customers can view own order items" ON public.order_items;
CREATE POLICY "Customers can view own order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.orders
      WHERE orders.id = order_items.order_id
        AND orders.user_id = auth.uid()
    )
  );

-- 3. Upgrade place_cod_order RPC cleanly to accept optional server-verified p_user_id
DROP FUNCTION IF EXISTS public.place_cod_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB);

CREATE OR REPLACE FUNCTION public.place_cod_order(
  p_idempotency_key UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_division TEXT,
  p_district TEXT,
  p_upazila TEXT,
  p_delivery_address TEXT,
  p_customer_note TEXT DEFAULT NULL,
  p_coupon_code TEXT DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::JSONB,
  p_user_id UUID DEFAULT NULL
)
RETURNS TABLE (
  order_id UUID,
  order_number TEXT,
  confirmation_token UUID,
  subtotal_poisha INTEGER,
  discount_total_poisha INTEGER,
  delivery_charge_poisha INTEGER,
  grand_total_poisha INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.orders%ROWTYPE;
  v_settings public.store_settings%ROWTYPE;
  v_coupon public.coupons%ROWTYPE;
  v_item JSONB;
  v_product public.products%ROWTYPE;
  v_product_id UUID;
  v_qty INTEGER;
  v_unit_price INTEGER;
  v_line_total INTEGER;
  v_subtotal INTEGER := 0;
  v_discount INTEGER := 0;
  v_delivery_charge INTEGER := 13000;
  v_grand_total INTEGER := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_confirmation_token UUID := gen_random_uuid();
  v_normalized_coupon TEXT;
  v_merged_items JSONB;
  v_req_count INTEGER;
BEGIN
  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing
    FROM public.orders
    WHERE idempotency_key = p_idempotency_key;

    IF FOUND THEN
      RETURN QUERY SELECT
        v_existing.id,
        v_existing.order_number,
        v_existing.confirmation_token,
        v_existing.subtotal_poisha,
        v_existing.discount_total_poisha,
        v_existing.delivery_charge_poisha,
        v_existing.grand_total_poisha;
      RETURN;
    END IF;
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty.';
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object('product_id', agg.pid, 'quantity', agg.qty)
    ORDER BY agg.pid
  )
  INTO v_merged_items
  FROM (
    SELECT
      (elem->>'product_id')::UUID AS pid,
      SUM((elem->>'quantity')::INTEGER)::INTEGER AS qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem->>'product_id')::UUID
  ) AS agg;

  v_req_count := jsonb_array_length(v_merged_items);
  IF v_req_count = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty.';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(v_merged_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Quantity must be greater than zero.';
    END IF;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id
    FOR UPDATE;

    IF NOT FOUND OR NOT v_product.is_active THEN
      RAISE EXCEPTION 'One or more selected products are no longer available.';
    END IF;

    IF v_product.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%" (available: %).', v_product.name, v_product.stock_quantity;
    END IF;

    v_unit_price := COALESCE(v_product.discount_price_poisha, v_product.regular_price_poisha);
    v_line_total := v_unit_price * v_qty;
    v_subtotal := v_subtotal + v_line_total;
  END LOOP;

  v_normalized_coupon := NULLIF(UPPER(TRIM(COALESCE(p_coupon_code, ''))), '');
  IF v_normalized_coupon IS NOT NULL THEN
    SELECT * INTO v_coupon
    FROM public.coupons
    WHERE UPPER(code) = v_normalized_coupon
      AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid or inactive coupon code.';
    END IF;

    IF v_coupon.starts_at IS NOT NULL AND now() < v_coupon.starts_at THEN
      RAISE EXCEPTION 'This coupon is not active yet.';
    END IF;

    IF v_coupon.expires_at IS NOT NULL AND now() > v_coupon.expires_at THEN
      RAISE EXCEPTION 'This coupon has expired.';
    END IF;

    IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
      RAISE EXCEPTION 'This coupon has reached its usage limit.';
    END IF;

    IF v_subtotal < v_coupon.minimum_order_amount_poisha THEN
      RAISE EXCEPTION 'Order subtotal does not meet the minimum amount for this coupon.';
    END IF;

    IF v_coupon.discount_type = 'percentage' THEN
      v_discount := FLOOR((v_subtotal::BIGINT * v_coupon.discount_value) / 100.0)::INTEGER;
      IF v_coupon.maximum_discount_poisha IS NOT NULL AND v_discount > v_coupon.maximum_discount_poisha THEN
        v_discount := v_coupon.maximum_discount_poisha;
      END IF;
    ELSE
      v_discount := v_coupon.discount_value;
    END IF;

    IF v_discount > v_subtotal THEN
      v_discount := v_subtotal;
    END IF;

    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = v_coupon.id;
  END IF;

  SELECT * INTO v_settings
  FROM public.store_settings
  LIMIT 1;

  IF FOUND THEN
    IF LOWER(TRIM(p_district)) = 'dhaka' THEN
      v_delivery_charge := COALESCE(
        v_settings.inside_dhaka_delivery_charge_poisha,
        v_settings.default_delivery_charge_poisha,
        7000
      );
    ELSE
      v_delivery_charge := COALESCE(
        v_settings.outside_dhaka_delivery_charge_poisha,
        v_settings.default_delivery_charge_poisha,
        13000
      );
    END IF;

    IF v_settings.free_delivery_threshold_poisha IS NOT NULL
       AND v_subtotal >= v_settings.free_delivery_threshold_poisha THEN
      v_delivery_charge := 0;
    END IF;
  ELSE
    IF LOWER(TRIM(p_district)) = 'dhaka' THEN
      v_delivery_charge := 7000;
    ELSE
      v_delivery_charge := 13000;
    END IF;
  END IF;

  v_grand_total := GREATEST(0, v_subtotal - v_discount) + v_delivery_charge;
  v_order_number := 'SHK-' || to_char(now() AT TIME ZONE 'Asia/Dhaka', 'YYYYMMDD') || '-' || LPAD(nextval('public.order_number_seq')::TEXT, 4, '0');

  INSERT INTO public.orders (
    order_number,
    user_id,
    customer_name,
    customer_phone,
    division,
    district,
    upazila,
    delivery_address,
    customer_note,
    subtotal_poisha,
    discount_total_poisha,
    delivery_charge_poisha,
    grand_total_poisha,
    payment_method,
    payment_status,
    order_status,
    idempotency_key,
    confirmation_token
  )
  VALUES (
    v_order_number,
    p_user_id,
    TRIM(p_customer_name),
    TRIM(p_customer_phone),
    TRIM(p_division),
    TRIM(p_district),
    TRIM(p_upazila),
    TRIM(p_delivery_address),
    NULLIF(TRIM(COALESCE(p_customer_note, '')), ''),
    v_subtotal,
    v_discount,
    v_delivery_charge,
    v_grand_total,
    'cod',
    'pending',
    'pending',
    p_idempotency_key,
    v_confirmation_token
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(v_merged_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id;

    v_unit_price := COALESCE(v_product.discount_price_poisha, v_product.regular_price_poisha);
    v_line_total := v_unit_price * v_qty;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name_snapshot,
      product_slug_snapshot,
      unit_price_snapshot_poisha,
      quantity,
      line_total_poisha,
      unit_label_snapshot
    )
    VALUES (
      v_order_id,
      v_product.id,
      v_product.name_bn || ' (' || v_product.name || ')',
      v_product.slug,
      v_unit_price,
      v_qty,
      v_line_total,
      v_product.unit_label
    );

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_qty
    WHERE id = v_product.id;
  END LOOP;

  RETURN QUERY SELECT
    v_order_id,
    v_order_number,
    v_confirmation_token,
    v_subtotal,
    v_discount,
    v_delivery_charge,
    v_grand_total;
END;
$$;

REVOKE ALL ON FUNCTION public.place_cod_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_cod_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, UUID) TO service_role;
