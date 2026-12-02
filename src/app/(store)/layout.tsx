import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatsAppFloatingButton } from "@/components/layout/whatsapp-button";
import { CartProvider } from "@/components/cart/cart-provider";
import { getPublicStoreSettings } from "@/lib/services/store-settings";

/**
 * Shared customer-facing storefront shell with persistent CartProvider.
 */
export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicStoreSettings();

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <AnnouncementBar message={settings.announcementText} />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <WhatsAppFloatingButton whatsappNumber={settings.whatsappNumber} />
      </div>
    </CartProvider>
  );
}
