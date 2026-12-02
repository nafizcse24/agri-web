import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/500.css";
import "@fontsource/hind-siliguri/600.css";
import "@fontsource/hind-siliguri/700.css";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Shikor (শিকড়) — Discover Local Treasures",
    template: "%s | Shikor (শিকড়)",
  },
  description:
    "বাংলার ঐতিহ্য, আপনার ঘরে — Discover authentic Bangladeshi traditional foods, agricultural products, organic harvests, and handcrafted local treasures delivered nationwide.",
  keywords: [
    "Shikor",
    "শিকড়",
    "Bangladeshi traditional food",
    "organic products Bangladesh",
    "agricultural products",
    "rural handicrafts",
    "Cash on Delivery Bangladesh",
  ],
  openGraph: {
    type: "website",
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    siteName: "Shikor (শিকড়)",
    title: "Shikor (শিকড়) — বাংলার ঐতিহ্য, আপনার ঘরে",
    description:
      "বাংলার ঐতিহ্য, আপনার ঘরে — Authentic Bangladeshi traditional foods, agricultural harvests, organic goods, and handcrafted local treasures with nationwide Cash on Delivery.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shikor (শিকড়) — Discover Local Treasures",
    description:
      "বাংলার ঐতিহ্য, আপনার ঘরে — Authentic Bangladeshi agricultural & traditional products delivered across 64 districts.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-harvest-orange/20 selection:text-foreground">
        {children}
      </body>
    </html>
  );
}
