import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildCatalogHref } from "@/lib/utils/catalog-params";
import type { CatalogSortOption } from "@/types/catalog";

interface CatalogPaginationProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
  queryParams: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: CatalogSortOption;
  };
}

/**
 * Numbered pagination control (1, 2, 3...) without a Load More button.
 */
export function CatalogPagination({
  basePath,
  currentPage,
  totalPages,
  queryParams,
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
    >
      {currentPage > 1 ? (
        <Link
          href={buildCatalogHref(basePath, {
            ...queryParams,
            page: currentPage - 1,
          })}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-forest-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-forest-sage/50 hover:bg-secondary"
        >
          <ChevronLeft className="size-3.5" />
          <span className="font-bangla">আগের পাতা</span>
        </Link>
      ) : (
        <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-forest-border/50 bg-card/40 px-3 text-xs text-muted-foreground opacity-50">
          <ChevronLeft className="size-3.5" />
          <span className="font-bangla">আগের পাতা</span>
        </span>
      )}

      {pages.map((pageNumber) => {
        const isCurrent = pageNumber === currentPage;
        return (
          <Link
            key={pageNumber}
            href={buildCatalogHref(basePath, {
              ...queryParams,
              page: pageNumber,
            })}
            aria-current={isCurrent ? "page" : undefined}
            className={`inline-flex size-9 items-center justify-center rounded-lg border tabular-nums text-sm font-medium transition-colors ${
              isCurrent
                ? "border-primary bg-primary text-white shadow-xs"
                : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-secondary"
            }`}
          >
            {pageNumber}
          </Link>
        );
      })}

      {currentPage < totalPages ? (
        <Link
          href={buildCatalogHref(basePath, {
            ...queryParams,
            page: currentPage + 1,
          })}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-forest-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-forest-sage/50 hover:bg-secondary"
        >
          <span className="font-bangla">পরের পাতা</span>
          <ChevronRight className="size-3.5" />
        </Link>
      ) : (
        <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-forest-border/50 bg-card/40 px-3 text-xs text-muted-foreground opacity-50">
          <span className="font-bangla">পরের পাতা</span>
          <ChevronRight className="size-3.5" />
        </span>
      )}
    </nav>
  );
}
