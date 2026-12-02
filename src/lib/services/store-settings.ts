import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";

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

  // Normalize Bangladeshi local mobile format 01XXXXXXXXX -> 8801XXXXXXXXX
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `88${digits}`;
  }

  const base = `https://wa.me/${digits}`;
  if (!prefillMessage) return base;
  return `${base}?text=${encodeURIComponent(prefillMessage)}`;
}

/**
 * Cached public storefront contact, social links, and delivery settings.
 * Revalidated whenever an admin updates store settings.
 */
export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  "use cache";
  cacheTag("store-settings");
  cacheLife("hours");

  const envWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const envStoreName = process.env.NEXT_PUBLIC_STORE_NAME ?? "Shikor (শিকড়)";

  try {
    const supabase = createSupabasePublicClient();
    const { data } = await supabase
      .from("store_settings")
      .select(
        "store_name, store_name_bn, contact_phone, contact_email, whatsapp_number, facebook_url, instagram_url, address, default_delivery_charge_poisha, inside_dhaka_delivery_charge_poisha, outside_dhaka_delivery_charge_poisha",
      )
      .limit(1)
      .maybeSingle();

    return {
      storeName: data?.store_name || envStoreName,
      storeNameBn: data?.store_name_bn || "শিকড়",
      contactPhone: data?.contact_phone || DEFAULT_PHONE,
      contactEmail: data?.contact_email || DEFAULT_EMAIL,
      whatsappNumber: data?.whatsapp_number || envWhatsapp,
      facebookUrl: data?.facebook_url || null,
      instagramUrl: data?.instagram_url || null,
      address: data?.address || DEFAULT_ADDRESS,
      insideDhakaDeliveryChargePoisha:
        data?.inside_dhaka_delivery_charge_poisha ??
        data?.default_delivery_charge_poisha ??
        7000,
      outsideDhakaDeliveryChargePoisha:
        data?.outside_dhaka_delivery_charge_poisha ??
        data?.default_delivery_charge_poisha ??
        13000,
    };
  } catch {
    return {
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
    };
  }
}
