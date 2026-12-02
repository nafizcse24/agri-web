-- ============================================================
-- Shikor (শিকড়) — Phase 7 Migration 007: Order & Courier Management RPC
-- ============================================================

-- 1. Add courier_notes to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS courier_notes TEXT;

-- 2. Order Status History table (audit trail)
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id
  ON public.order_status_history (order_id, created_at DESC);

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage order status history" ON public.order_status_history;
CREATE POLICY "Admins can manage order status history"
  ON public.order_status_history FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT, INSERT ON public.order_status_history TO authenticated;
GRANT ALL ON public.order_status_history TO service_role;

-- 3. Atomic Admin Order & Courier Update RPC
--    - Enforces admin authorization (is_admin() or service_role)
--    - Validates allowed status transitions
--    - Restores stock once & idempotently on cancelled/returned
--    - Records status transitions in order_status_history
CREATE OR REPLACE FUNCTION public.admin_update_order(
  p_order_id UUID,
  p_order_status TEXT,
  p_payment_status TEXT,
  p_courier_name TEXT DEFAULT NULL,
  p_consignment_id TEXT DEFAULT NULL,
  p_tracking_url TEXT DEFAULT NULL,
  p_shipped_at TIMESTAMPTZ DEFAULT NULL,
  p_delivery_charge_poisha INTEGER DEFAULT NULL,
  p_courier_notes TEXT DEFAULT NULL,
  p_admin_note TEXT DEFAULT NULL,
  p_status_note TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item RECORD;
  v_new_delivery INTEGER;
  v_new_grand_total INTEGER;
  v_new_shipped_at TIMESTAMPTZ;
  v_new_delivered_at TIMESTAMPTZ;
  v_prev_status TEXT;
  v_should_restore BOOLEAN := false;
  v_allowed BOOLEAN := false;
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required.';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_prev_status := v_order.order_status;

  -- Validate allowed status transition
  IF p_order_status = v_order.order_status THEN
    v_allowed := true;
  ELSE
    CASE v_order.order_status
      WHEN 'pending' THEN
        v_allowed := p_order_status IN ('confirmed', 'processing', 'cancelled');
      WHEN 'confirmed' THEN
        v_allowed := p_order_status IN ('processing', 'shipped', 'cancelled');
      WHEN 'processing' THEN
        v_allowed := p_order_status IN ('shipped', 'cancelled');
      WHEN 'shipped' THEN
        v_allowed := p_order_status IN ('delivered', 'returned');
      WHEN 'delivered' THEN
        v_allowed := p_order_status IN ('returned');
      ELSE
        v_allowed := false;
    END CASE;
  END IF;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Status transition from "%" to "%" is not allowed.', v_order.order_status, p_order_status;
  END IF;

  -- Validate payment_status
  IF p_payment_status NOT IN ('pending', 'paid', 'failed', 'refunded') THEN
    RAISE EXCEPTION 'Invalid payment status.';
  END IF;

  -- Idempotent stock restoration on cancellation or return
  IF p_order_status IN ('cancelled', 'returned') AND NOT v_order.stock_restored THEN
    FOR v_item IN
      SELECT product_id, quantity
      FROM public.order_items
      WHERE order_id = v_order.id
        AND product_id IS NOT NULL
      ORDER BY product_id
    LOOP
      UPDATE public.products
      SET stock_quantity = stock_quantity + v_item.quantity
      WHERE id = v_item.product_id;
    END LOOP;
    v_should_restore := true;
  ELSE
    v_should_restore := v_order.stock_restored;
  END IF;

  -- Recompute delivery charge & grand total safely if updated
  v_new_delivery := COALESCE(p_delivery_charge_poisha, v_order.delivery_charge_poisha);
  IF v_new_delivery < 0 THEN
    RAISE EXCEPTION 'Delivery charge cannot be negative.';
  END IF;
  v_new_grand_total := GREATEST(0, v_order.subtotal_poisha - v_order.discount_total_poisha) + v_new_delivery;

  -- Timestamps
  v_new_shipped_at := COALESCE(p_shipped_at, v_order.shipped_at);
  IF p_order_status = 'shipped' AND v_new_shipped_at IS NULL THEN
    v_new_shipped_at := now();
  END IF;

  v_new_delivered_at := v_order.delivered_at;
  IF p_order_status = 'delivered' AND v_new_delivered_at IS NULL THEN
    v_new_delivered_at := now();
  END IF;

  UPDATE public.orders
  SET
    order_status = p_order_status,
    payment_status = p_payment_status,
    courier_name = NULLIF(TRIM(COALESCE(p_courier_name, '')), ''),
    consignment_id = NULLIF(TRIM(COALESCE(p_consignment_id, '')), ''),
    tracking_url = NULLIF(TRIM(COALESCE(p_tracking_url, '')), ''),
    shipped_at = v_new_shipped_at,
    delivered_at = v_new_delivered_at,
    delivery_charge_poisha = v_new_delivery,
    grand_total_poisha = v_new_grand_total,
    courier_notes = NULLIF(TRIM(COALESCE(p_courier_notes, '')), ''),
    admin_note = NULLIF(TRIM(COALESCE(p_admin_note, '')), ''),
    stock_restored = v_should_restore
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  -- Record status change when order_status transitioned
  IF p_order_status IS DISTINCT FROM v_prev_status THEN
    INSERT INTO public.order_status_history (
      order_id,
      from_status,
      to_status,
      changed_by,
      note
    )
    VALUES (
      v_order.id,
      v_prev_status,
      p_order_status,
      auth.uid(),
      NULLIF(TRIM(COALESCE(p_status_note, '')), '')
    );
  END IF;

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, INTEGER, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, INTEGER, TEXT, TEXT, TEXT) TO authenticated, service_role;
