import type { MetadataRoute } from "next";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
).replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/account",
          "/auth/",
          "/cart",
          "/checkout",
          "/order-confirmation/",
          "/design-system",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
