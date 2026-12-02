import type { Metadata } from "next";
import { getAdminHomepageOffer } from "@/lib/actions/offer";
import { AdminOfferEditor } from "@/components/admin/admin-offer-editor";

export const metadata: Metadata = {
  title: "Homepage Offer Editor · Admin",
};

/**
 * Admin portal page for editing the storefront homepage promotional offer banner
 * and top announcement bar (/admin/offers).
 */
export default async function AdminOffersPage() {
  const { settingsId, offer, migrationPending } =
    await getAdminHomepageOffer();

  return (
    <AdminOfferEditor
      settingsId={settingsId}
      initialOffer={offer}
      migrationPending={migrationPending}
    />
  );
}
