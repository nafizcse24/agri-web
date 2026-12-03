"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/admin";
import type { OrderStatus } from "@/types/database";

const bdOptionalPhoneRegex = /^(?:|(?:\+?88)?01[3-9]\d{8})$/;

const customerProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "আপনার নাম কমপক্ষে ২ অক্ষরের হতে হবে (Full name required).")
    .max(120),
  phone: z
    .string()
    .trim()
    .regex(
      bdOptionalPhoneRegex,
      "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (e.g. 017XXXXXXXX).",
    )
    .optional()
    .default(""),
});

export interface CustomerOrderItemSummary {
  id: string;
  productNameSnapshot: string;
  quantity: number;
  lineTotalPoisha: number;
  unitLabelSnapshot: string;
}

export interface CustomerOrderSummary {
  id: string;
  orderNumber: string;
  confirmationToken: string;
  orderStatus: OrderStatus;
  paymentStatus: string;
  grandTotalPoisha: number;
  courierName: string | null;
  consignmentId: string | null;
  trackingUrl: string | null;
  createdAt: string;
  items: CustomerOrderItemSummary[];
}

export interface CustomerAccountData {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
  isAdmin: boolean;
  orders: CustomerOrderSummary[];
  ordersMigrationPending: boolean;
}

/**
 * Loads the authenticated customer's profile and linked order history.
 */
export async function getCustomerAccountData(): Promise<CustomerAccountData | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const googleName =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    "";
  const avatarUrl =
    (typeof meta.avatar_url === "string" && meta.avatar_url) ||
    (typeof meta.picture === "string" && meta.picture) ||
    null;

  let orders: CustomerOrderSummary[] = [];
  let ordersMigrationPending = false;

  const { data: orderRows, error: ordersErr } = await supabase
    .from("orders")
    .select(
      `
      id, order_number, confirmation_token, order_status, payment_status,
      grand_total_poisha, courier_name, consignment_id, tracking_url, created_at,
      order_items (
        id, product_name_snapshot, quantity, line_total_poisha, unit_label_snapshot
      )
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (ordersErr) {
    if (ordersErr.message.includes("user_id")) {
      ordersMigrationPending = true;
    }
  } else if (orderRows) {
    type RawOrder = {
      id: string;
      order_number: string;
      confirmation_token: string;
      order_status: OrderStatus;
      payment_status: string;
      grand_total_poisha: number;
      courier_name: string | null;
      consignment_id: string | null;
      tracking_url: string | null;
      created_at: string;
      order_items: Array<{
        id: string;
        product_name_snapshot: string;
        quantity: number;
        line_total_poisha: number;
        unit_label_snapshot: string;
      }>;
    };

    orders = (orderRows as unknown as RawOrder[]).map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      confirmationToken: o.confirmation_token,
      orderStatus: o.order_status,
      paymentStatus: o.payment_status,
      grandTotalPoisha: o.grand_total_poisha,
      courierName: o.courier_name,
      consignmentId: o.consignment_id,
      trackingUrl: o.tracking_url,
      createdAt: o.created_at,
      items: (o.order_items ?? []).map((it) => ({
        id: it.id,
        productNameSnapshot: it.product_name_snapshot,
        quantity: it.quantity,
        lineTotalPoisha: it.line_total_poisha,
        unitLabelSnapshot: it.unit_label_snapshot,
      })),
    }));
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name || googleName || "Shikor Customer",
    phone: profile?.phone || "",
    avatarUrl,
    isAdmin: profile?.role === "admin",
    orders,
    ordersMigrationPending,
  };
}

/**
 * Updates the signed-in customer's saved name and BD mobile number (never role).
 */
export async function updateCustomerProfileAction(
  rawValues: unknown,
): Promise<ActionResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { ok: false, message: "Please sign in first." };
    }

    const parsed = customerProfileSchema.safeParse(rawValues);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid profile input.",
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone || null,
      })
      .eq("id", user.id);

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidatePath("/account");
    revalidatePath("/checkout");
    return {
      ok: true,
      message: "প্রোফাইল তথ্য সংরক্ষিত হয়েছে · Profile saved successfully.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to save profile.",
    };
  }
}

/**
 * Signs out the current customer session and returns to the storefront.
 */
export async function signOutCustomerAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
