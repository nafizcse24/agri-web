import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import {
  DEFAULT_ANNOUNCEMENT_TEXT,
  DEFAULT_HOMEPAGE_OFFER,
  homepageOfferSchema,
  type HomepageOfferConfig,
} from "@/lib/validations/offer";

export interface PublicStoreSettings {
  storeName: string;
  storeNameBn: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  facebookUrl: string | null;
  instagramUrl: string | null;
  address: string;
  insideDhakaDeliveryChargePoisha: number;
  outsideDhakaDeliveryChargePoisha: number;
  announcementText: string;
  homepageOffer: HomepageOfferConfig;
}

const DEFAULT_PHONE = "+880 1XXX-XXXXXX";
const DEFAULT_EMAIL = "support@shikor.bd";
const DEFAULT_ADDRESS = "ঢাকা, বাংলাদেশ — সারা দেশে কুরিয়ার ডেলিভারি";

function isPlaceholderContact(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return !trimmed || trimmed.includes("X") || trimmed.includes("x");
}

/**
 * Formats a Bangladeshi or international phone string into a safe https://wa.me/ URL.
 */
export function buildWhatsAppHref(
  rawNumber: string | null | undefined,
  prefillMessage?: string,
): string | null {
  if (isPlaceholderContact(rawNumber)) return null;
  let digits = rawNumber!.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("0") && digits.length === 11) {
    digits = `88${digits}`;
  }

  const base = `https://wa.me/${digits}`;
  if (!prefillMessage) return base;
  return `${base}?text=${encodeURIComponent(prefillMessage)}`;
}

/**
 * Safely parses stored homepage offer JSON + announcement text with defaults.
 */
export function normalizeHomepageOffer(
  rawOffer: unknown,
  rawAnnouncement: string | null | undefined,
): HomepageOfferConfig {
  const announcementText =
    typeof rawAnnouncement === "string" && rawAnnouncement.trim().length > 0
      ? rawAnnouncement.trim()
      : DEFAULT_ANNOUNCEMENT_TEXT;

  if (!rawOffer || typeof rawOffer !== "object") {
    return { ...DEFAULT_HOMEPAGE_OFFER, announcementText };
  }

  const parsed = homepageOfferSchema.safeParse({
    ...DEFAULT_HOMEPAGE_OFFER,
    ...(rawOffer as Record<string, unknown>),
    announcementText,
  });

  if (!parsed.success) {
    return { ...DEFAULT_HOMEPAGE_OFFER, announcementText };
  }

  return parsed.data;
}

/**
 * Cached public storefront contact, social links, delivery settings, and homepage offer config.
 * Revalidated whenever an admin updates store settings or the homepage offer.
 */
export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  "use cache";
  cacheTag("store-settings");
  cacheLife("hours");

  const envWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const envStoreName = process.env.NEXT_PUBLIC_STORE_NAME ?? "Shikor (শিকড়)";

  const fallbackDefaults: PublicStoreSettings = {
    storeName: envStoreName,
    storeNameBn: "শিকড়",
    contactPhone: DEFAULT_PHONE,
    contactEmail: DEFAULT_EMAIL,
    whatsappNumber: envWhatsapp,
    facebookUrl: null,
    instagramUrl: null,
    address: DEFAULT_ADDRESS,
    insideDhakaDeliveryChargePoisha: 7000,
    outsideDhakaDeliveryChargePoisha: 13000,
    announcementText: DEFAULT_ANNOUNCEMENT_TEXT,
    homepageOffer: DEFAULT_HOMEPAGE_OFFER,
  };

  try {
    const supabase = createSupabasePublicClient();

    const res = await supabase
      .from("store_settings")
      .select(
        "store_name, store_name_bn, contact_phone, contact_email, whatsapp_number, facebook_url, instagram_url, address, default_delivery_charge_poisha, inside_dhaka_delivery_charge_poisha, outside_dhaka_delivery_charge_poisha, announcement_text, homepage_offer",
      )
      .limit(1)
      .maybeSingle();

    // Graceful fallback if Migration 009 columns are not yet applied in Postgres
    if (res.error) {
      const legacyRes = await supabase
        .from("store_settings")
        .select(
          "store_name, store_name_bn, contact_phone, contact_email, whatsapp_number, facebook_url, instagram_url, address, default_delivery_charge_poisha, inside_dhaka_delivery_charge_poisha, outside_dhaka_delivery_charge_poisha",
        )
        .limit(1)
        .maybeSingle();

      if (!legacyRes.data) return fallbackDefaults;
      const d = legacyRes.data;
      return {
        storeName: d.store_name || envStoreName,
        storeNameBn: d.store_name_bn || "শিকড়",
        contactPhone: d.contact_phone || DEFAULT_PHONE,
        contactEmail: d.contact_email || DEFAULT_EMAIL,
        whatsappNumber: d.whatsapp_number || envWhatsapp,
        facebookUrl: d.facebook_url || null,
        instagramUrl: d.instagram_url || null,
        address: d.address || DEFAULT_ADDRESS,
        insideDhakaDeliveryChargePoisha:
          d.inside_dhaka_delivery_charge_poisha ??
          d.default_delivery_charge_poisha ??
          7000,
        outsideDhakaDeliveryChargePoisha:
          d.outside_dhaka_delivery_charge_poisha ??
          d.default_delivery_charge_poisha ??
          13000,
        announcementText: DEFAULT_ANNOUNCEMENT_TEXT,
        homepageOffer: DEFAULT_HOMEPAGE_OFFER,
      };
    }

    const data = res.data;
    if (!data) return fallbackDefaults;

    const offer = normalizeHomepageOffer(
      data.homepage_offer,
      data.announcement_text,
    );

    return {
      storeName: data.store_name || envStoreName,
      storeNameBn: data.store_name_bn || "শিকড়",
      contactPhone: data.contact_phone || DEFAULT_PHONE,
      contactEmail: data.contact_email || DEFAULT_EMAIL,
      whatsappNumber: data.whatsapp_number || envWhatsapp,
      facebookUrl: data.facebook_url || null,
      instagramUrl: data.instagram_url || null,
      address: data.address || DEFAULT_ADDRESS,
      insideDhakaDeliveryChargePoisha:
        data.inside_dhaka_delivery_charge_poisha ??
        data.default_delivery_charge_poisha ??
        7000,
      outsideDhakaDeliveryChargePoisha:
        data.outside_dhaka_delivery_charge_poisha ??
        data.default_delivery_charge_poisha ??
        13000,
      announcementText: offer.announcementText || DEFAULT_ANNOUNCEMENT_TEXT,
      homepageOffer: offer,
    };
  } catch {
    return fallbackDefaults;
  }
}
