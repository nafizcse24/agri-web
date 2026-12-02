import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { catalogQuerySchema, slugSchema } from "@/lib/validations/catalog";
import type { CategoryCardItem } from "@/components/products/category-card";
import type { ProductCardItem } from "@/components/products/product-card";
import type {
  CatalogCategory,
  CatalogProduct,
  CatalogQueryParams,
  PaginatedProductsResult,
} from "@/types/catalog";

const DEFAULT_PAGE_SIZE = 8;

const PRODUCT_SELECT = `
  id,
  category_id,
  name,
  name_bn,
  slug,
  short_description,
  description,
  regular_price_poisha,
  discount_price_poisha,
  stock_quantity,
  sku,
  unit_label,
  weight_or_size,
  origin_location,
  ingredients,
  shelf_life,
  expiry_information,
  storage_instructions,
  is_featured,
  is_best_seller,
  is_active,
  created_at,
  categories (
    id,
    name,
    name_bn,
    slug
  ),
  product_images (
    id,
    image_url,
    alt_text,
    sort_order
  )
`;

export class CatalogServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogServiceError";
  }
}

interface JoinedProductRow {
  id: string;
  category_id: string | null;
  name: string;
  name_bn: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  regular_price_poisha: number;
  discount_price_poisha: number | null;
  stock_quantity: number;
  sku: string | null;
  unit_label: string;
  weight_or_size: string | null;
  origin_location: string | null;
  ingredients: string | null;
  shelf_life: string | null;
  expiry_information: string | null;
  storage_instructions: string | null;
  is_featured: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  created_at: string;
  categories: {
    id: string;
    name: string;
    name_bn: string;
    slug: string;
  } | null;
  product_images: Array<{
    id: string;
    image_url: string;
    alt_text: string | null;
    sort_order: number;
  }>;
}

function getEffectivePricePoisha(product: CatalogProduct): number {
  return product.discountPricePoisha ?? product.regularPricePoisha;
}

function mapProductRow(row: JoinedProductRow): CatalogProduct {
  const images = [...(row.product_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      imageUrl: img.image_url,
      altText: img.alt_text ?? row.name,
      sortOrder: img.sort_order,
    }));

  return {
    id: row.id,
    categoryId: row.category_id ?? "",
    categoryName: row.categories?.name ?? "Uncategorized",
    categoryNameBn: row.categories?.name_bn ?? "অন্যান্য",
    categorySlug: row.categories?.slug ?? "other-unique-products",
    name: row.name,
    nameBn: row.name_bn,
    slug: row.slug,
    shortDescription: row.short_description ?? "",
    description: row.description ?? row.short_description ?? "",
    regularPricePoisha: row.regular_price_poisha,
    discountPricePoisha: row.discount_price_poisha,
    stockQuantity: row.stock_quantity,
    sku: row.sku ?? "SHK-ITEM",
    unitLabel: row.unit_label,
    weightOrSize: row.weight_or_size ?? row.unit_label,
    originLocation: row.origin_location ?? "Bangladesh",
    ingredients: row.ingredients,
    shelfLife: row.shelf_life,
    expiryInformation: row.expiry_information,
    storageInstructions: row.storage_instructions,
    isFeatured: row.is_featured,
    isBestSeller: row.is_best_seller,
    isActive: row.is_active,
    createdAt: row.created_at,
    images,
  };
}

/**
 * Fetches & caches the active catalog snapshot in memory (`cacheTag("catalog")`)
 * so every search, category filter, price filter, sort, and page click executes locally in <1ms.
 */
async function getCachedCatalogSnapshot(): Promise<{
  categories: CatalogCategory[];
  products: CatalogProduct[];
}> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();

  const [catRes, prodRes] = await Promise.all([
    supabase
      .from("categories")
      .select(
        "id, name, name_bn, slug, description, image_url, sort_order, is_active",
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
  ]);

  if (catRes.error) {
    throw new CatalogServiceError(
      `Failed to load categories from Supabase (${catRes.error.message}).`,
    );
  }
  if (prodRes.error) {
    throw new CatalogServiceError(
      `Failed to load products from Supabase (${prodRes.error.message}).`,
    );
  }

  const products = (
    (prodRes.data ?? []) as unknown as JoinedProductRow[]
  ).map(mapProductRow);

  const countByCategory = new Map<string, number>();
  for (const p of products) {
    if (p.categoryId) {
      countByCategory.set(
        p.categoryId,
        (countByCategory.get(p.categoryId) ?? 0) + 1,
      );
    }
  }

  const categories: CatalogCategory[] = (catRes.data ?? []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    nameBn: cat.name_bn,
    slug: cat.slug,
    description: cat.description ?? "",
    imageUrl: cat.image_url,
    sortOrder: cat.sort_order,
    isActive: cat.is_active,
    productCount: countByCategory.get(cat.id) ?? 0,
  }));

  return { categories, products };
}

/**
 * Maps a full CatalogProduct to the lighter ProductCardItem shape.
 */
export function toProductCardItem(product: CatalogProduct): ProductCardItem {
  const primaryImage = [...product.images].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )[0];

  return {
    id: product.id,
    name: product.name,
    nameBn: product.nameBn,
    slug: product.slug,
    categoryName: `${product.categoryNameBn} · ${product.categoryName}`,
    originLocation: product.originLocation,
    unitLabel: product.unitLabel,
    weightOrSize: product.weightOrSize,
    regularPricePoisha: product.regularPricePoisha,
    discountPricePoisha: product.discountPricePoisha,
    stockQuantity: product.stockQuantity,
    imageUrl: primaryImage?.imageUrl ?? null,
    imageAlt: primaryImage?.altText ?? product.name,
    isFeatured: product.isFeatured,
  };
}

/**
 * Maps a CatalogCategory to the lighter CategoryCardItem shape.
 */
export function toCategoryCardItem(category: CatalogCategory): CategoryCardItem {
  return {
    id: category.id,
    name: category.name,
    nameBn: category.nameBn,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl ?? null,
    productCount: category.productCount,
  };
}

/**
 * Returns active categories ordered by sortOrder.
 */
export async function getActiveCategories(): Promise<CatalogCategory[]> {
  const { categories } = await getCachedCatalogSnapshot();
  return categories;
}

/**
 * Finds a single active product card by UUID for Homepage Hero Spotlight.
 */
export async function getCatalogProductCardById(
  productId: string | null | undefined,
): Promise<ProductCardItem | null> {
  if (!productId) return null;
  const { products } = await getCachedCatalogSnapshot();
  const match = products.find((p) => p.id === productId);
  return match ? toProductCardItem(match) : null;
}

/**
 * Lightweight active product slugs + timestamps for sitemap generation.
 */
export async function getActiveProductSitemapEntries(): Promise<
  Array<{ slug: string; createdAt: string }>
> {
  const { products } = await getCachedCatalogSnapshot();
  return products.map((p) => ({ slug: p.slug, createdAt: p.createdAt }));
}

/**
 * Finds an active category by its URL slug.
 */
export async function getCategoryBySlug(
  slug: string,
): Promise<CatalogCategory | null> {
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success) return null;

  const { categories } = await getCachedCatalogSnapshot();
  return categories.find((c) => c.slug === parsedSlug.data) ?? null;
}

/**
 * Queries active products with Zod-validated search, category filter,
 * effective price range filter, sorting, and numbered pagination.
 */
export async function queryCatalogProducts(
  rawParams: CatalogQueryParams = {},
): Promise<PaginatedProductsResult> {
  const parsed = catalogQuerySchema.safeParse(rawParams);
  const params = parsed.success
    ? parsed.data
    : {
        search: "",
        sort: "newest" as const,
        page: 1,
        pageSize: DEFAULT_PAGE_SIZE,
      };

  const { products } = await getCachedCatalogSnapshot();
  const normalizedSearch = (params.search ?? "").trim().toLowerCase();

  let filtered = products;

  if (params.categorySlug && params.categorySlug !== "all") {
    filtered = filtered.filter((p) => p.categorySlug === params.categorySlug);
  }

  if (normalizedSearch.length > 0) {
    filtered = filtered.filter((p) => {
      const haystack = [
        p.name,
        p.nameBn,
        p.shortDescription,
        p.originLocation,
        p.categoryName,
        p.categoryNameBn,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }

  if (typeof params.minPriceBdt === "number") {
    const minPoisha = Math.round(params.minPriceBdt * 100);
    filtered = filtered.filter((p) => getEffectivePricePoisha(p) >= minPoisha);
  }

  if (typeof params.maxPriceBdt === "number") {
    const maxPoisha = Math.round(params.maxPriceBdt * 100);
    filtered = filtered.filter((p) => getEffectivePricePoisha(p) <= maxPoisha);
  }

  const sorted = [...filtered].sort((a, b) => {
    switch (params.sort) {
      case "price-asc":
        return getEffectivePricePoisha(a) - getEffectivePricePoisha(b);
      case "price-desc":
        return getEffectivePricePoisha(b) - getEffectivePricePoisha(a);
      case "featured":
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      case "newest":
      default:
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    }
  });

  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / params.pageSize));
  const currentPage = Math.min(params.page, totalPages);
  const start = (currentPage - 1) * params.pageSize;

  return {
    items: sorted.slice(start, start + params.pageSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize: params.pageSize,
  };
}

/**
 * Fetches a single active product by its SEO-friendly slug.
 */
export async function getProductBySlug(
  slug: string,
): Promise<CatalogProduct | null> {
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success) return null;

  const { products } = await getCachedCatalogSnapshot();
  return products.find((p) => p.slug === parsedSlug.data) ?? null;
}

/**
 * Fetches related active products in the same category (excluding current product).
 */
export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit = 4,
): Promise<CatalogProduct[]> {
  const { products } = await getCachedCatalogSnapshot();

  const sameCategory = products.filter(
    (p) => p.id !== productId && p.categoryId === categoryId,
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }

  const fallback = products.filter(
    (p) => p.id !== productId && p.categoryId !== categoryId,
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}

/**
 * Returns featured categories, best sellers, and new arrivals for the homepage.
 */
export async function getHomepageCatalogData() {
  const { categories, products } = await getCachedCatalogSnapshot();

  return {
    featuredCategories: categories.slice(0, 4).map(toCategoryCardItem),
    bestSellingProducts: products
      .filter((p) => p.isBestSeller)
      .slice(0, 4)
      .map(toProductCardItem),
    newArrivalProducts: products.slice(0, 4).map(toProductCardItem),
  };
}
