"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeHomepageOffer } from "@/lib/services/store-settings";
import {
  DEFAULT_HOMEPAGE_OFFER,
  homepageOfferSchema,
  type HomepageOfferConfig,
} from "@/lib/validations/offer";
import type { ActionResult } from "@/lib/actions/admin";
import type { Json } from "@/types/database";

export interface AdminOfferLoadResult {
  settingsId: string | null;
  offer: HomepageOfferConfig;
  migrationPending: boolean;
}

/**
 * Loads the current homepage offer configuration for the Admin Offer Editor.
 */
export async function getAdminHomepageOffer(): Promise<AdminOfferLoadResult> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("store_settings")
    .select("id, announcement_text, homepage_offer")
    .limit(1)
    .maybeSingle();

  if (error) {
    const { data: legacy } = await supabase
      .from("store_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    return {
      settingsId: legacy?.id ?? null,
      offer: DEFAULT_HOMEPAGE_OFFER,
      migrationPending: true,
    };
  }

  return {
    settingsId: data?.id ?? null,
    offer: normalizeHomepageOffer(
      data?.homepage_offer,
      data?.announcement_text,
    ),
    migrationPending: false,
  };
}

/**
 * Saves the homepage promotional offer banner, announcement strip & hero spotlight into store_settings.
 */
export async function updateHomepageOfferAction(
  settingsId: string | null,
  rawValues: unknown,
): Promise<ActionResult> {
  try {
    await requireAdminAction();

    const parsed = homepageOfferSchema.safeParse(rawValues);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid offer data.",
      };
    }

    const v = parsed.data;
    const supabase = await createSupabaseServerClient();

    const offerJson: Json = {
      isActive: v.isActive,
      badgeText: v.badgeText,
      title: v.title,
      highlightText: v.highlightText,
      description: v.description,
      couponCode: v.couponCode,
      ctaLabel: v.ctaLabel,
      ctaHref: v.ctaHref,
      heroProductId: v.heroProductId ?? null,
    };

    const payload = {
      announcement_text: v.announcementText || null,
      homepage_offer: offerJson,
    };

    if (settingsId) {
      const { error } = await supabase
        .from("store_settings")
        .update(payload)
        .eq("id", settingsId);

      if (error) {
        if (
          error.message.includes("homepage_offer") ||
          error.message.includes("announcement_text")
        ) {
          return {
            ok: false,
            message:
              "Database migration 009 is not applied yet. Please run supabase/migrations/202612020009_phase10_homepage_offer.sql in Supabase SQL Editor first.",
          };
        }
        return { ok: false, message: error.message };
      }
    } else {
      const { error } = await supabase.from("store_settings").insert(payload);
      if (error) {
        if (
          error.message.includes("homepage_offer") ||
          error.message.includes("announcement_text")
        ) {
          return {
            ok: false,
            message:
              "Database migration 009 is not applied yet. Please run supabase/migrations/202612020009_phase10_homepage_offer.sql in Supabase SQL Editor first.",
          };
        }
        return { ok: false, message: error.message };
      }
    }

    updateTag("store-settings");
    revalidatePath("/");
    revalidatePath("/admin/offers");
    revalidatePath("/admin/products");

    return {
      ok: true,
      message: "Homepage offer and spotlight settings saved!",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to save homepage offer.",
    };
  }
}

/**
 * Sets or clears the single "Most Featured" product showcased in the Homepage Hero Card.
 */
export async function setHeroFeaturedProductAction(
  productId: string | null,
): Promise<ActionResult> {
  try {
    await requireAdminAction();

    if (productId !== null && !z.string().uuid().safeParse(productId).success) {
      return { ok: false, message: "Invalid product ID." };
    }

    const supabase = await createSupabaseServerClient();

    if (productId) {
      const { data: prod } = await supabase
        .from("products")
        .select("id, name, is_active")
        .eq("id", productId)
        .maybeSingle();

      if (!prod) {
        return { ok: false, message: "Selected product not found." };
      }
      if (!prod.is_active) {
        return {
          ok: false,
          message:
            "Activate this product first before setting it as Most Featured on the homepage.",
        };
      }
    }

    const current = await getAdminHomepageOffer();
    if (current.migrationPending) {
      return {
        ok: false,
        message:
          "Please run supabase/migrations/202612020009_phase10_homepage_offer.sql in Supabase SQL Editor first.",
      };
    }

    const updatedOffer: HomepageOfferConfig = {
      ...current.offer,
      heroProductId: productId,
    };

    const saveRes = await updateHomepageOfferAction(
      current.settingsId,
      updatedOffer,
    );

    if (!saveRes.ok) {
      return saveRes;
    }

    return {
      ok: true,
      message: productId
        ? "Most Featured (Hero Spotlight) product updated on homepage!"
        : "Removed Hero Spotlight product (homepage reverted to seasonal showcase).",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Failed to update Most Featured product.",
    };
  }
}
