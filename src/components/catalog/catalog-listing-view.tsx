import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  CatalogServiceError,
  getActiveCategories,
  queryCatalogProducts,
  toProductCardItem,
} from "@/lib/services/catalog";
import {
  parseCatalogSearchParams,
  type RawSearchParams,
} from "@/lib/utils/catalog-params";
import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { CatalogProductGrid } from "@/components/catalog/catalog-product-grid";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import type { CatalogCategory } from "@/types/catalog";

interface CatalogListingViewProps {
  basePath: string;
  eyebrow: string;
  titleBn: string;
  descriptionBn: string;
  rawSearchParams: RawSearchParams;
  fixedCategory?: CatalogCategory;
  showCategoryFilter?: boolean;
}

/**
 * Shared server-rendered catalog view for /shop, /category/[slug], and /search.
 */
export async function CatalogListingView({
  basePath,
  eyebrow,
  titleBn,
  descriptionBn,
  rawSearchParams,
  fixedCategory,
  showCategoryFilter = true,
}: CatalogListingViewProps) {
  const query = parseCatalogSearchParams(rawSearchParams, {
    fixedCategorySlug: fixedCategory?.slug,
    pageSize: 8,
  });

  let categories: CatalogCategory[] = [];
  let result: Awaited<ReturnType<typeof queryCatalogProducts>> | null = null;
  let loadError: string | null = null;

  try {
    const [cats, productsResult] = await Promise.all([
      getActiveCategories(),
      queryCatalogProducts(query),
    ]);
    categories = cats;
    result = productsResult;
  } catch (error) {
    loadError =
      error instanceof CatalogServiceError
        ? error.message
        : "Unable to load catalog products from Supabase right now.";
  }

  if (loadError || !result) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="ক্যাটালগ লোড করা যায়নি · Catalog Unavailable"
          description={loadError ?? "Please check your Supabase migration and connection."}
        />
      </div>
    );
  }

  const cardItems = result.items.map(toProductCardItem);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="font-bangla hover:text-foreground">
          হোম
        </Link>
        <ChevronRight className="size-3.5" />
        {fixedCategory ? (
          <>
            <Link href="/shop" className="font-bangla hover:text-foreground">
              সব পণ্য
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="font-bangla text-forest-sage">
              {fixedCategory.nameBn}
            </span>
          </>
        ) : (
          <span className="font-bangla text-forest-sage">{titleBn}</span>
        )}
      </nav>

      {/* Page Header */}
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
          {eyebrow}
        </p>
        <h1 className="font-bangla text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {titleBn}
        </h1>
        <p className="font-bangla max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {descriptionBn}
        </p>
      </div>

      {/* Quick Category Pills on /shop */}
      {showCategoryFilter ? (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className={`font-bangla rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              !query.categorySlug || query.categorySlug === "all"
                ? "border-primary bg-primary font-medium text-white"
                : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-secondary"
            }`}
          >
            সব পণ্য · All
          </Link>
          {categories.map((cat) => {
            const active = query.categorySlug === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className={`font-bangla rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  active
                    ? "border-primary bg-primary font-medium text-white"
                    : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-secondary"
                }`}
              >
                {cat.nameBn}
              </Link>
            );
          })}
        </div>
      ) : null}

      {/* Search, Filter & Sort */}
      <CatalogFilters
        basePath={basePath}
        categories={categories}
        showCategoryFilter={showCategoryFilter}
        initialQuery={query.search ?? ""}
        initialCategory={query.categorySlug ?? "all"}
        initialMinPrice={query.minPriceBdt}
        initialMaxPrice={query.maxPriceBdt}
        initialSort={query.sort ?? "newest"}
        totalItems={result.totalItems}
      />

      {/* Product Grid */}
      <CatalogProductGrid products={cardItems} resetHref={basePath} />

      {/* Numbered Pagination */}
      <CatalogPagination
        basePath={basePath}
        currentPage={result.currentPage}
        totalPages={result.totalPages}
        queryParams={{
          q: query.search,
          category: showCategoryFilter ? query.categorySlug : undefined,
          minPrice: query.minPriceBdt,
          maxPrice: query.maxPriceBdt,
          sort: query.sort,
        }}
      />
    </div>
  );
}

/**
 * Fallback skeleton while resolving searchParams / catalog queries.
 */
export function CatalogListingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-forest-border pb-6">
        <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
        <div className="h-9 w-64 animate-pulse rounded bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}
