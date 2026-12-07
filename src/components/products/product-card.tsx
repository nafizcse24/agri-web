"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, ShoppingBag, Sprout } from "lucide-react";
import { cn } from "cn";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface ProductCardItem {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  categoryName?: string | null;
  originLocation?: string | null;
  unitLabel: string;
  weightOrSize?: string | null;
  regularPricePoisha: number;
  discountPricePoisha?: number | null;
  stockQuantity: number;
  imageUrl?: string | null;
  imageAlt?: string | null;
  isFeatured?: boolean;
}

interface ProductCardProps {
  product: ProductCardItem;
  onAddToCart?: (product: ProductCardItem) => void;
  className?: string;
}

/**
 * Reusable Shikor product card supporting bilingual titles, BDT poisha pricing,
 * origin provenance badges, stock states, and cart action.
 */
export function ProductCard({
  product,
  onAddToCart,
  className,
}: ProductCardProps) {
  const hasDiscount =
    typeof product.discountPricePoisha === "number" &&
    product.discountPricePoisha < product.regularPricePoisha;

  const activePrice = hasDiscount
    ? product.discountPricePoisha!
    : product.regularPricePoisha;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.regularPricePoisha - product.discountPricePoisha!) /
          product.regularPricePoisha) *
          100,
      )
    : 0;

  const isOutOfStock = product.stockQuantity <= 0;
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 5;

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-xs transition-all duration-250 ease-out hover:border-primary/45 hover:shadow-md motion-safe:hover:-translate-y-1",
        className,
      )}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary p-4 text-center">
            <Sprout className="size-8 text-primary/70" />
            <span className="font-bangla text-xs text-muted-foreground">
              {product.nameBn ?? product.name}
            </span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {hasDiscount && discountPercent > 0 ? (
            <Badge variant="destructive" className="tabular-nums shadow-xs">
              -{discountPercent}%
            </Badge>
          ) : product.isFeatured ? (
            <Badge variant="orange" className="shadow-xs">
              Featured
            </Badge>
          ) : (
            <span />
          )}

          {isOutOfStock ? (
            <Badge variant="destructive" className="font-bangla shadow-xs">
              স্টক শেষ
            </Badge>
          ) : isLowStock ? (
            <Badge variant="warning" className="font-bangla tabular-nums shadow-xs">
              মাত্র {product.stockQuantity}টি বাকি
            </Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-muted-foreground">
          {product.categoryName ? (
            <span className="truncate font-medium text-primary">
              {product.categoryName}
            </span>
          ) : (
            <span />
          )}
          {product.originLocation ? (
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="size-3 shrink-0 text-harvest-orange transition-transform duration-200 motion-safe:group-hover:scale-110" />
              {product.originLocation}
            </span>
          ) : null}
        </div>

        <div className="space-y-1">
          <Link
            href={`/products/${product.slug}`}
            className="block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.nameBn ? (
              <h3 className="font-bangla line-clamp-1 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                {product.nameBn}
              </h3>
            ) : null}
            <p
              className={cn(
                "line-clamp-1 transition-colors",
                product.nameBn
                  ? "text-xs text-muted-foreground"
                  : "text-base font-semibold text-foreground group-hover:text-primary",
              )}
            >
              {product.name}
            </p>
          </Link>
          <p className="text-xs text-muted-foreground">
            {product.weightOrSize ?? product.unitLabel}
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/80 pt-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums text-lg font-bold text-primary">
                {formatBDT(activePrice)}
              </span>
              {hasDiscount ? (
                <span className="tabular-nums text-xs text-muted-foreground line-through">
                  {formatBDT(product.regularPricePoisha)}
                </span>
              ) : null}
            </div>
            <span className="text-[11px] text-muted-foreground">
              per {product.unitLabel}
            </span>
          </div>

          <Button
            type="button"
            variant={isOutOfStock ? "outline" : "orange"}
            size="sm"
            disabled={isOutOfStock}
            onClick={() => onAddToCart?.(product)}
            aria-label={`Add ${product.name} to cart`}
            className="font-bangla"
          >
            <ShoppingBag className="size-3.5 transition-transform duration-200 motion-safe:group-hover/button:scale-110" />
            <span>{isOutOfStock ? "স্টক নেই" : "কার্টে যোগ"}</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
