"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminAction } from "@/lib/supabase/auth";
import { bdtToPoisha } from "@/lib/utils/currency";
import {
  updateOrderSchema,
  type UpdateOrderFormValues,
} from "@/lib/validations/orders";
import type { ActionResult } from "@/lib/actions/admin";

/**
 * Updates order status, payment status, manual courier tracking details, and admin notes
 * atomically through the admin_update_order RPC (with idempotent stock restoration).
 */
export async function updateAdminOrderAction(
  orderId: string,
  rawValues: UpdateOrderFormValues,
): Promise<ActionResult> {
  try {
    await requireAdminAction();

    const parsed = updateOrderSchema.safeParse(rawValues);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid order update data.",
      };
    }

    const v = parsed.data;
    const supabase = await createSupabaseServerClient();

    const shippedIso = v.shippedAt
      ? new Date(`${v.shippedAt}T12:00:00Z`).toISOString()
      : null;

    const { error } = await supabase.rpc("admin_update_order", {
      p_order_id: orderId,
      p_order_status: v.orderStatus,
      p_payment_status: v.paymentStatus,
      p_courier_name: v.courierName || null,
      p_consignment_id: v.consignmentId || null,
      p_tracking_url: v.trackingUrl || null,
      p_shipped_at: shippedIso,
      p_delivery_charge_poisha: bdtToPoisha(v.deliveryChargeBdt),
      p_courier_notes: v.courierNotes || null,
      p_admin_note: v.adminNote || null,
      p_status_note: v.statusNote || null,
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    updateTag("catalog");
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/customers");

    return { ok: true, message: "Order and courier details updated." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to update order.",
    };
  }
}
