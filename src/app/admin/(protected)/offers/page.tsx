import type { Metadata } from "next";
import { getAdminHomepageOffer } from "@/lib/actions/offer";
import { getAdminProducts } from "@/lib/services/admin";
import { AdminOfferEditor } from "@/components/admin/admin-offer-editor";

export const metadata: Metadata = {
  title: "Homepage Offer Editor · Admin",
};

/**
 * Admin portal page for editing the storefront homepage promotional offer banner,
 * top announcement bar, and Most Featured Hero Spotlight product (/admin/offers).
 */
export default async function AdminOffersPage() {
  const [{ settingsId, offer, migrationPending }, products] = await Promise.all([
    getAdminHomepageOffer(),
    getAdminProducts(),
  ]);

  const activeProducts = products
    .filter((p) => p.isActive)
    .map((p) => ({
      id: p.id,
      name: p.name,
      nameBn: p.nameBn,
      sku: p.sku,
    }));

  return (
    <AdminOfferEditor
      settingsId={settingsId}
      initialOffer={offer}
      migrationPending={migrationPending}
      activeProducts={activeProducts}
    />
  );
}
