import type { MetadataRoute } from "next";
import {
  getActiveCategories,
  getActiveProductSitemapEntries,
} from "@/lib/services/catalog";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
).replace(/\/$/, "");

const STATIC_ROUTES = [
  "",
  "/shop",
  "/search",
  "/about",
  "/contact",
  "/faq",
  "/shipping-policy",
  "/return-policy",
  "/privacy-policy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "" || route === "/shop" ? "daily" : "monthly",
    priority: route === "" ? 1.0 : route === "/shop" ? 0.9 : 0.6,
  }));

  try {
    const [categories, products] = await Promise.all([
      getActiveCategories(),
      getActiveProductSitemapEntries(),
    ]);

    const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${siteUrl}/category/${cat.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const productEntries: MetadataRoute.Sitemap = products.map((prod) => ({
      url: `${siteUrl}/products/${prod.slug}`,
      lastModified: prod.createdAt ? new Date(prod.createdAt) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticEntries, ...categoryEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
