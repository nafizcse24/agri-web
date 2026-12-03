"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/utils/currency";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import {
  cartItemPayloadSchema,
  placeOrderRequestSchema,
  type PlaceOrderRequestValues,
} from "@/lib/validations/checkout";
import type {
  CartItem,
  CartValidationAdjustment,
  StoreDeliveryConfig,
} from "@/types/cart";
import { z } from "zod";

const DEFAULT_DELIVERY_CONFIG: StoreDeliveryConfig = {
  defaultDeliveryChargePoisha: 13000,
  insideDhakaDeliveryChargePoisha: 7000,
  outsideDhakaDeliveryChargePoisha: 13000,
  freeDeliveryThresholdPoisha: null,
};

/**
 * Fetches live store delivery charges (uncached) from Supabase store_settings.
 */
export async function getLiveDeliveryConfig(): Promise<StoreDeliveryConfig> {
  const supabase = createSupabasePublicClient();
  const { data } = await supabase
    .from("store_settings")
    .select(
      "default_delivery_charge_poisha, inside_dhaka_delivery_charge_poisha, outside_dhaka_delivery_charge_poisha, free_delivery_threshold_poisha",
    )
    .limit(1)
    .maybeSingle();

  if (!data) return DEFAULT_DELIVERY_CONFIG;

  return {
    defaultDeliveryChargePoisha: data.default_delivery_charge_poisha ?? 13000,
    insideDhakaDeliveryChargePoisha:
      data.inside_dhaka_delivery_charge_poisha ?? 7000,
    outsideDhakaDeliveryChargePoisha:
      data.outside_dhaka_delivery_charge_poisha ?? 13000,
    freeDeliveryThresholdPoisha: data.free_delivery_threshold_poisha ?? null,
  };
}

/**
 * Revalidates cart items against live Supabase product prices and stock availability.
 */
export async function revalidateCartItemsAction(
  requestedItems: Array<{ productId: string; quantity: number }>,
): Promise<{
  items: CartItem[];
  adjustments: CartValidationAdjustment[];
  deliveryConfig: StoreDeliveryConfig;
}> {
  const parsed = z.array(cartItemPayloadSchema).safeParse(requestedItems);
  const deliveryConfig = await getLiveDeliveryConfig();

  if (!parsed.success || parsed.data.length === 0) {
    return { items: [], adjustments: [], deliveryConfig };
  }

  const ids = Array.from(new Set(parsed.data.map((item) => item.productId)));
  const supabase = createSupabasePublicClient();

  const { data: rows, error } = await supabase
    .from("products")
    .select(
      `
      id, slug, name, name_bn, regular_price_poisha, discount_price_poisha,
      stock_quantity, unit_label, weight_or_size, is_active,
      product_images ( image_url, sort_order )
    `,
    )
    .in("id", ids);

  if (error || !rows) {
    return { items: [], adjustments: [], deliveryConfig };
  }

  type LiveRow = {
    id: string;
    slug: string;
    name: string;
    name_bn: string;
    regular_price_poisha: number;
    discount_price_poisha: number | null;
    stock_quantity: number;
    unit_label: string;
    weight_or_size: string | null;
    is_active: boolean;
    product_images: Array<{ image_url: string; sort_order: number }>;
  };

  const rowMap = new Map<string, LiveRow>(
    (rows as unknown as LiveRow[]).map((r) => [r.id, r]),
  );

  const validItems: CartItem[] = [];
  const adjustments: CartValidationAdjustment[] = [];

  for (const req of parsed.data) {
    const product = rowMap.get(req.productId);
    if (!product || !product.is_active) {
      adjustments.push({
        productId: req.productId,
        message: "একটি পণ্য বর্তমানে স্টোরে অনুপলব্ধ হওয়ায় কার্ট থেকে সরানো হয়েছে।",
      });
      continue;
    }

    if (product.stock_quantity <= 0) {
      adjustments.push({
        productId: req.productId,
        message: `"${product.name_bn}" এর স্টক শেষ হওয়ায় কার্ট থেকে সরানো হয়েছে।`,
      });
      continue;
    }

    const clampedQty = Math.min(req.quantity, product.stock_quantity);
    if (clampedQty < req.quantity) {
      adjustments.push({
        productId: req.productId,
        message: `"${product.name_bn}" এর পরিমাণ স্টকের সাথে মিলিয়ে ${clampedQty} টি করা হয়েছে।`,
      });
    }

    const activePrice =
      typeof product.discount_price_poisha === "number" &&
      product.discount_price_poisha < product.regular_price_poisha
        ? product.discount_price_poisha
        : product.regular_price_poisha;

    const primaryImage = [...(product.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    )[0]?.image_url;

    validItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      nameBn: product.name_bn,
      imageUrl: primaryImage ?? null,
      unitLabel: product.unit_label,
      weightOrSize: product.weight_or_size ?? product.unit_label,
      unitPricePoisha: activePrice,
      regularPricePoisha: product.regular_price_poisha,
      quantity: clampedQty,
      maxStock: product.stock_quantity,
    });
  }

  return { items: validItems, adjustments, deliveryConfig };
}

/**
 * Validates a coupon code server-side without exposing all coupons to the client.
 */
export async function previewCouponAction(
  rawCode: string,
  subtotalPoisha: number,
): Promise<{
  ok: boolean;
  code: string;
  discountPoisha: number;
  message: string;
}> {
  const rate = await checkRateLimit({
    bucket: "coupon-preview",
    limit: 20,
    windowMs: 5 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      ok: false,
      code: "",
      discountPoisha: 0,
      message: "অনেকবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }

  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      ok: false,
      code: "",
      discountPoisha: 0,
      message: "কুপন কোড লিখুন।",
    };
  }

  const admin = createSupabaseAdminClient();
  const { data: coupon, error } = await admin
    .from("coupons")
    .select("*")
    .ilike("code", code)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !coupon) {
    return {
      ok: false,
      code,
      discountPoisha: 0,
      message: "কুপন কোডটি সঠিক নয় বা বর্তমানে সক্রিয় নয়।",
    };
  }

  const now = Date.now();
  if (coupon.starts_at && now < Date.parse(coupon.starts_at)) {
    return {
      ok: false,
      code,
      discountPoisha: 0,
      message: "এই কুপনটি এখনো চালু হয়নি।",
    };
  }
  if (coupon.expires_at && now > Date.parse(coupon.expires_at)) {
    return {
      ok: false,
      code,
      discountPoisha: 0,
      message: "এই কুপনটির মেয়াদ শেষ হয়ে গেছে।",
    };
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return {
      ok: false,
      code,
      discountPoisha: 0,
      message: "এই কুপনের ব্যবহারের সীমা শেষ হয়ে গেছে।",
    };
  }
  if (subtotalPoisha < coupon.minimum_order_amount_poisha) {
    return {
      ok: false,
      code,
      discountPoisha: 0,
      message: `এই কুপনের জন্য ন্যূনতম ${formatBDT(coupon.minimum_order_amount_poisha)} অর্ডার প্রয়োজন।`,
    };
  }

  let discountPoisha =
    coupon.discount_type === "percentage"
      ? Math.floor((subtotalPoisha * coupon.discount_value) / 100)
      : coupon.discount_value;

  if (
    coupon.maximum_discount_poisha !== null &&
    discountPoisha > coupon.maximum_discount_poisha
  ) {
    discountPoisha = coupon.maximum_discount_poisha;
  }

  discountPoisha = Math.min(discountPoisha, subtotalPoisha);

  return {
    ok: true,
    code: coupon.code,
    discountPoisha,
    message: `${coupon.code} প্রয়োগ হয়েছে — ${formatBDT(discountPoisha)} ছাড়!`,
  };
}

/**
 * Places a guest Cash on Delivery (COD) order atomically using the place_cod_order RPC.
 * All prices, coupons, delivery charges, and stock deductions are computed server-side.
 */
export async function placeCodOrderAction(
  rawInput: PlaceOrderRequestValues,
): Promise<
  | {
      ok: true;
      orderNumber: string;
      confirmationToken: string;
    }
  | {
      ok: false;
      message: string;
    }
> {
  const rate = await checkRateLimit({
    bucket: "place-cod-order",
    limit: 8,
    windowMs: 5 * 60 * 1000,
  });
  if (!rate.allowed) {
    return {
      ok: false,
      message: "অল্প সময়ে অনেকগুলো অর্ডার অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে ১–২ মিনিট পর চেষ্টা করুন।",
    };
  }

  const parsed = placeOrderRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "অনুগ্রহ করে সকল তথ্য সঠিকভাবে পূরণ করুন।",
    };
  }

  const v = parsed.data;
  const admin = createSupabaseAdminClient();

  // Mandatory customer authentication resolved strictly on the server before placing any order
  let verifiedUserId: string | null = null;
  try {
    const serverSupabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();
    verifiedUserId = user?.id ?? null;
  } catch {
    verifiedUserId = null;
  }

  if (!verifiedUserId) {
    return {
      ok: false,
      message:
        "অর্ডার নিশ্চিত করতে অনুগ্রহ করে আগে গুগল দিয়ে সাইন ইন করুন · Please sign in with Google before placing an order.",
    };
  }

  const baseRpcArgs = {
    p_idempotency_key: v.idempotencyKey,
    p_customer_name: v.customerName,
    p_customer_phone: v.customerPhone,
    p_division: v.division,
    p_district: v.district,
    p_upazila: v.upazila,
    p_delivery_address: v.deliveryAddress,
    p_customer_note: v.customerNote || null,
    p_coupon_code: v.couponCode || null,
    p_items: v.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })),
  };

  let { data, error } = await admin.rpc("place_cod_order", {
    ...baseRpcArgs,
    p_user_id: verifiedUserId,
  });

  // Backward-compatible fallback if Migration 010 has not been executed yet
  if (error && (error.code === "PGRST202" || error.message.includes("p_user_id"))) {
    const legacy = await admin.rpc("place_cod_order", baseRpcArgs);
    data = legacy.data;
    error = legacy.error;
  }

  if (error || !data || data.length === 0) {
    return {
      ok: false,
      message:
        error?.message ||
        "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    };
  }

  const created = data[0];

  updateTag("catalog");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/account");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/customers");

  return {
    ok: true,
    orderNumber: created.order_number,
    confirmationToken: created.confirmation_token,
  };
}
