"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { bdtToPoisha } from "@/lib/utils/currency";
import { couponFormSchema } from "@/lib/validations/coupons";
import type { ActionResult } from "@/lib/actions/admin";

function toIsoOrNull(input?: string): string | null {
  if (!input) return null;
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

/**
 * Creates or updates a promotional coupon (admin only).
 * Stores fixed amounts, minimum order, and maximum discount cap in poisha.
 */
export async function upsertCouponAction(
  couponId: string | null,
  rawValues: unknown,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = couponFormSchema.safeParse(rawValues);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid coupon values.",
      };
    }

    const v = parsed.data;
    const supabase = await createSupabaseServerClient();

    const payload = {
      code: v.code,
      discount_type: v.discountType,
      discount_value:
        v.discountType === "percentage"
          ? Math.round(v.discountValue)
          : bdtToPoisha(v.discountValue),
      minimum_order_amount_poisha: bdtToPoisha(v.minimumOrderAmountBdt),
      maximum_discount_poisha:
        v.discountType === "percentage" &&
        v.maximumDiscountBdt !== "" &&
        v.maximumDiscountBdt !== null &&
        v.maximumDiscountBdt !== undefined
          ? bdtToPoisha(Number(v.maximumDiscountBdt))
          : null,
      usage_limit:
        v.usageLimit !== "" &&
        v.usageLimit !== null &&
        v.usageLimit !== undefined
          ? Number(v.usageLimit)
          : null,
      starts_at: toIsoOrNull(v.startsAt),
      expires_at: toIsoOrNull(v.expiresAt),
      is_active: v.isActive,
    };

    if (couponId) {
      const { error } = await supabase
        .from("coupons")
        .update(payload)
        .eq("id", couponId);

      if (error) {
        if (error.code === "23505") {
          return {
            ok: false,
            message: "A coupon with this code already exists.",
          };
        }
        return { ok: false, message: error.message };
      }
    } else {
      const { error } = await supabase.from("coupons").insert(payload);

      if (error) {
        if (error.code === "23505") {
          return {
            ok: false,
            message: "A coupon with this code already exists.",
          };
        }
        return { ok: false, message: error.message };
      }
    }

    revalidatePath("/admin/coupons");
    return {
      ok: true,
      message: couponId
        ? `Coupon ${v.code} updated successfully.`
        : `Coupon ${v.code} created successfully.`,
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to save coupon.",
    };
  }
}

/**
 * Toggles a coupon's active state without changing its rules or usage count.
 */
export async function toggleCouponActiveAction(
  couponId: string,
  nextState: boolean,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("coupons")
      .update({ is_active: nextState })
      .eq("id", couponId);

    if (error) return { ok: false, message: error.message };

    revalidatePath("/admin/coupons");
    return {
      ok: true,
      message: nextState ? "Coupon activated." : "Coupon deactivated.",
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to toggle coupon.",
    };
  }
}

/**
 * Permanently deletes a coupon that is no longer needed.
 */
export async function deleteCouponAction(
  couponId: string,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", couponId);

    if (error) return { ok: false, message: error.message };

    revalidatePath("/admin/coupons");
    return { ok: true, message: "Coupon deleted." };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Failed to delete coupon.",
    };
  }
}
