import type { CatalogQueryParams, CatalogSortOption } from "@/types/catalog";

export type RawSearchParams = Record<string, string | string[] | undefined>;

const VALID_SORTS: CatalogSortOption[] = [
  "newest",
  "price-asc",
  "price-desc",
  "featured",
];

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseOptionalNonNegativeNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

/**
 * Parses URL searchParams into typed CatalogQueryParams.
 */
export function parseCatalogSearchParams(
  searchParams: RawSearchParams,
  options?: { fixedCategorySlug?: string; pageSize?: number },
): CatalogQueryParams {
  const rawSort = firstParam(searchParams.sort);
  const sort: CatalogSortOption = VALID_SORTS.includes(
    rawSort as CatalogSortOption,
  )
    ? (rawSort as CatalogSortOption)
    : "newest";

  const rawPage = Number(firstParam(searchParams.page) ?? "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  return {
    search: firstParam(searchParams.q)?.trim() ?? "",
    categorySlug:
      options?.fixedCategorySlug ??
      firstParam(searchParams.category)?.trim() ??
      undefined,
    minPriceBdt: parseOptionalNonNegativeNumber(firstParam(searchParams.minPrice)),
    maxPriceBdt: parseOptionalNonNegativeNumber(firstParam(searchParams.maxPrice)),
    sort,
    page,
    pageSize: options?.pageSize ?? 8,
  };
}

/**
 * Builds a clean query string preserving active filters/sort/pagination.
 */
export function buildCatalogHref(
  basePath: string,
  params: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: CatalogSortOption;
    page?: number;
  },
): string {
  const qs = new URLSearchParams();

  if (params.q && params.q.trim()) qs.set("q", params.q.trim());
  if (params.category && params.category !== "all") {
    qs.set("category", params.category);
  }
  if (typeof params.minPrice === "number") {
    qs.set("minPrice", String(params.minPrice));
  }
  if (typeof params.maxPrice === "number") {
    qs.set("maxPrice", String(params.maxPrice));
  }
  if (params.sort && params.sort !== "newest") {
    qs.set("sort", params.sort);
  }
  if (params.page && params.page > 1) {
    qs.set("page", String(params.page));
  }

  const query = qs.toString();
  return query ? `${basePath}?${query}` : basePath;
}
