"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildCatalogHref } from "@/lib/utils/catalog-params";
import type { CatalogCategory, CatalogSortOption } from "@/types/catalog";

interface CatalogFiltersProps {
  basePath: string;
  categories: CatalogCategory[];
  showCategoryFilter?: boolean;
  initialQuery: string;
  initialCategory?: string;
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialSort: CatalogSortOption;
  totalItems: number;
}

const PRICE_PRESETS: Array<{
  labelBn: string;
  min?: number;
  max?: number;
}> = [
  { labelBn: "সব দাম", min: undefined, max: undefined },
  { labelBn: "৳৫০০ এর নিচে", min: undefined, max: 500 },
  { labelBn: "৳৫০০ – ৳১,০০০", min: 500, max: 1000 },
  { labelBn: "৳১,০০০+", min: 1000, max: undefined },
];

/**
 * URL-synchronized catalog filter, search, price range, and sort controls.
 */
export function CatalogFilters({
  basePath,
  categories,
  showCategoryFilter = true,
  initialQuery,
  initialCategory = "all",
  initialMinPrice,
  initialMaxPrice,
  initialSort,
  totalItems,
}: CatalogFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchText, setSearchText] = useState(initialQuery);
  const [minPriceText, setMinPriceText] = useState(
    typeof initialMinPrice === "number" ? String(initialMinPrice) : "",
  );
  const [maxPriceText, setMaxPriceText] = useState(
    typeof initialMaxPrice === "number" ? String(initialMaxPrice) : "",
  );

  function navigateWith(overrides: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: CatalogSortOption;
  }) {
    const nextMin =
      "minPrice" in overrides ? overrides.minPrice : initialMinPrice;
    const nextMax =
      "maxPrice" in overrides ? overrides.maxPrice : initialMaxPrice;

    const href = buildCatalogHref(basePath, {
      q: "q" in overrides ? overrides.q : searchText,
      category: showCategoryFilter
        ? "category" in overrides
          ? overrides.category
          : initialCategory
        : undefined,
      minPrice: nextMin,
      maxPrice: nextMax,
      sort: "sort" in overrides ? overrides.sort : initialSort,
      page: 1,
    });
    startTransition(() => {
      router.push(href);
    });
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigateWith({ q: searchText });
  }

  function handlePriceApply(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const minVal = minPriceText.trim() ? Number(minPriceText) : undefined;
    const maxVal = maxPriceText.trim() ? Number(maxPriceText) : undefined;
    navigateWith({
      minPrice:
        typeof minVal === "number" && Number.isFinite(minVal) && minVal >= 0
          ? minVal
          : undefined,
      maxPrice:
        typeof maxVal === "number" && Number.isFinite(maxVal) && maxVal >= 0
          ? maxVal
          : undefined,
    });
  }

  function handleReset() {
    setSearchText("");
    setMinPriceText("");
    setMaxPriceText("");
    router.push(basePath);
  }

  const hasActiveFilters =
    Boolean(initialQuery) ||
    (showCategoryFilter && Boolean(initialCategory && initialCategory !== "all")) ||
    typeof initialMinPrice === "number" ||
    typeof initialMaxPrice === "number" ||
    initialSort !== "newest";

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-white p-4 shadow-xs sm:p-5">
      <div className="grid gap-3 lg:grid-cols-12">
        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex gap-2 lg:col-span-5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="পণ্য বা জেলার নাম খুঁজুন (যেমন: মধু, গুড়, সিলেট)..."
              aria-label="Search products"
              className="font-bangla pl-9"
            />
          </div>
          <Button
            type="submit"
            variant="orange"
            disabled={isPending}
            className="font-bangla shrink-0"
          >
            {isPending ? "খুঁজছে..." : "খুঁজুন"}
          </Button>
        </form>

        {/* Category Select */}
        {showCategoryFilter ? (
          <div className="lg:col-span-4">
            <Select
              value={initialCategory || "all"}
              onValueChange={(value) =>
                navigateWith({ category: value ?? "all" })
              }
            >
              <SelectTrigger
                aria-label="Filter by category"
                className="font-bangla h-9 w-full bg-white"
              >
                <SelectValue placeholder="সব ক্যাটাগরি · All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="font-bangla">
                  সব ক্যাটাগরি (All Categories)
                </SelectItem>
                {categories.map((cat) => (
                  <SelectItem
                    key={cat.id}
                    value={cat.slug}
                    className="font-bangla"
                  >
                    {cat.nameBn} ({cat.name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        {/* Sort Select */}
        <div className={showCategoryFilter ? "lg:col-span-3" : "lg:col-span-7 lg:flex lg:justify-end"}>
          <Select
            value={initialSort}
            onValueChange={(value) =>
              navigateWith({ sort: (value as CatalogSortOption) ?? "newest" })
            }
          >
            <SelectTrigger
              aria-label="Sort products"
              className="font-bangla h-9 w-full bg-white lg:max-w-xs"
            >
              <SelectValue placeholder="সাজান · Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest" className="font-bangla">
                নতুন সংগ্রহ (Newest)
              </SelectItem>
              <SelectItem value="featured" className="font-bangla">
                নির্বাচিত পণ্য (Featured)
              </SelectItem>
              <SelectItem value="price-asc" className="font-bangla">
                দাম: কম থেকে বেশি (Price ↑)
              </SelectItem>
              <SelectItem value="price-desc" className="font-bangla">
                দাম: বেশি থেকে কম (Price ↓)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Price Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bangla inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <SlidersHorizontal className="size-3.5 text-primary" />
            মূল্য সীমা (BDT):
          </span>

          {PRICE_PRESETS.map((preset) => {
            const isActive =
              initialMinPrice === preset.min && initialMaxPrice === preset.max;
            return (
              <button
                key={preset.labelBn}
                type="button"
                onClick={() => {
                  setMinPriceText(
                    typeof preset.min === "number" ? String(preset.min) : "",
                  );
                  setMaxPriceText(
                    typeof preset.max === "number" ? String(preset.max) : "",
                  );
                  navigateWith({
                    minPrice: preset.min,
                    maxPrice: preset.max,
                  });
                }}
                className={`font-bangla rounded-full border px-3 py-1 text-xs transition-colors ${
                  isActive
                    ? "border-primary bg-primary font-medium text-white"
                    : "border-border bg-secondary/60 text-foreground hover:border-primary/40 hover:bg-secondary"
                }`}
              >
                {preset.labelBn}
              </button>
            );
          })}

          <form
            onSubmit={handlePriceApply}
            className="flex items-center gap-1.5 pl-1"
          >
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={minPriceText}
              onChange={(e) => setMinPriceText(e.target.value)}
              placeholder="Min ৳"
              aria-label="Minimum price in BDT"
              className="h-7 w-20 tabular-nums text-xs"
            />
            <span className="text-xs text-muted-foreground">–</span>
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={maxPriceText}
              onChange={(e) => setMaxPriceText(e.target.value)}
              placeholder="Max ৳"
              aria-label="Maximum price in BDT"
              className="h-7 w-20 tabular-nums text-xs"
            />
            <Button type="submit" variant="outline" size="xs">
              Apply
            </Button>
          </form>
        </div>

        <div className="flex items-center gap-3">
          <span className="tabular-nums text-xs font-medium text-muted-foreground">
            {totalItems} {totalItems === 1 ? "product" : "products"} found
          </span>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleReset}
              className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
            >
              <X className="size-3" />
              <span>Clear filters</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
