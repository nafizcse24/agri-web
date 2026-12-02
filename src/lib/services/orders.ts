import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminAction } from "@/lib/supabase/auth";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/database";

export interface AdminOrderListItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  division: string;
  district: string;
  upazila: string;
  grandTotalPoisha: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierName: string | null;
  consignmentId: string | null;
  createdAt: string;
}

export interface AdminOrderDetail {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  division: string;
  district: string;
  upazila: string;
  deliveryAddress: string;
  customerNote: string | null;
  subtotalPoisha: number;
  discountTotalPoisha: number;
  deliveryChargePoisha: number;
  grandTotalPoisha: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierName: string | null;
  consignmentId: string | null;
  trackingUrl: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  courierNotes: string | null;
  adminNote: string | null;
  stockRestored: boolean;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    productId: string | null;
    productNameSnapshot: string;
    productSlugSnapshot: string | null;
    unitPriceSnapshotPoisha: number;
    quantity: number;
    lineTotalPoisha: number;
    unitLabelSnapshot: string;
  }>;
  statusHistory: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
}

export interface AdminOrdersQuery {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

/**
 * Queries orders for the admin order management list with search, status, and date filters.
 */
export async function getAdminOrders(
  filters: AdminOrdersQuery = {},
): Promise<AdminOrderListItem[]> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("orders")
    .select(
      `
      id, order_number, customer_name, customer_phone,
      division, district, upazila, grand_total_poisha,
      payment_method, payment_status, order_status,
      courier_name, consignment_id, created_at
    `,
    )
    .order("created_at", { ascending: false });

  const safeSearch = (filters.search ?? "").replace(/[%_,()]/g, " ").trim();
  if (safeSearch) {
    query = query.or(
      `order_number.ilike.%${safeSearch}%,customer_phone.ilike.%${safeSearch}%,customer_name.ilike.%${safeSearch}%`,
    );
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("order_status", filters.status as OrderStatus);
  }

  if (filters.dateFrom) {
    query = query.gte("created_at", `${filters.dateFrom}T00:00:00.000Z`);
  }
  if (filters.dateTo) {
    query = query.lte("created_at", `${filters.dateTo}T23:59:59.999Z`);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch orders: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    division: row.division,
    district: row.district,
    upazila: row.upazila,
    grandTotalPoisha: row.grand_total_poisha,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    courierName: row.courier_name,
    consignmentId: row.consignment_id,
    createdAt: row.created_at,
  }));
}

/**
 * Fetches full order details, item snapshots, and status history by UUID or order_number.
 */
export async function getAdminOrderById(
  idOrNumber: string,
): Promise<AdminOrderDetail | null> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const isUuid = z.string().uuid().safeParse(idOrNumber).success;
  const orderQuery = isUuid
    ? supabase.from("orders").select("*").eq("id", idOrNumber).maybeSingle()
    : supabase
        .from("orders")
        .select("*")
        .eq("order_number", decodeURIComponent(idOrNumber))
        .maybeSingle();

  const orderRes = await orderQuery;

  if (orderRes.error) {
    throw new Error(`Failed to load order: ${orderRes.error.message}`);
  }
  if (!orderRes.data) return null;

  const o = orderRes.data;

  const [itemsRes, historyRes] = await Promise.all([
    supabase
      .from("order_items")
      .select("*")
      .eq("order_id", o.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("order_status_history")
      .select("id, from_status, to_status, note, created_at")
      .eq("order_id", o.id)
      .order("created_at", { ascending: false }),
  ]);

  return {
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    division: o.division,
    district: o.district,
    upazila: o.upazila,
    deliveryAddress: o.delivery_address,
    customerNote: o.customer_note,
    subtotalPoisha: o.subtotal_poisha,
    discountTotalPoisha: o.discount_total_poisha,
    deliveryChargePoisha: o.delivery_charge_poisha,
    grandTotalPoisha: o.grand_total_poisha,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    orderStatus: o.order_status,
    courierName: o.courier_name,
    consignmentId: o.consignment_id,
    trackingUrl: o.tracking_url,
    shippedAt: o.shipped_at,
    deliveredAt: o.delivered_at,
    courierNotes: o.courier_notes,
    adminNote: o.admin_note,
    stockRestored: o.stock_restored,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    items: (itemsRes.data ?? []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      productNameSnapshot: item.product_name_snapshot,
      productSlugSnapshot: item.product_slug_snapshot,
      unitPriceSnapshotPoisha: item.unit_price_snapshot_poisha,
      quantity: item.quantity,
      lineTotalPoisha: item.line_total_poisha,
      unitLabelSnapshot: item.unit_label_snapshot,
    })),
    statusHistory: (historyRes.data ?? []).map((h) => ({
      id: h.id,
      fromStatus: h.from_status,
      toStatus: h.to_status,
      note: h.note,
      createdAt: h.created_at,
    })),
  };
}
