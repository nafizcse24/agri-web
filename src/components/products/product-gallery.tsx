"use client";

import { useState } from "react";
import Image from "next/image";
import { Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProductImageItem } from "@/types/catalog";

interface ProductGalleryProps {
  productName: string;
  images: ProductImageItem[];
  discountPercent?: number;
  stockQuantity: number;
}

/**
 * Interactive product image gallery with thumbnail selector and stock/discount badges.
 */
export function ProductGallery({
  productName,
  images,
  discountPercent = 0,
  stockQuantity,
}: ProductGalleryProps) {
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = sortedImages[selectedIndex] ?? sortedImages[0];

  const isOutOfStock = stockQuantity <= 0;
  const isLowStock = stockQuantity > 0 && stockQuantity <= 5;

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-secondary shadow-xs">
        {activeImage ? (
          <Image
            src={activeImage.imageUrl}
            alt={activeImage.altText || productName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Sprout className="size-14 text-primary/50" />
          </div>
        )}

        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          {discountPercent > 0 ? (
            <Badge variant="destructive" className="tabular-nums shadow-xs">
              -{discountPercent}% ছাড়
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
              মাত্র {stockQuantity}টি বাকি
            </Badge>
          ) : null}
        </div>
      </div>

      {sortedImages.length > 1 ? (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {sortedImages.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition-all duration-200 ${
                  isSelected
                    ? "border-forest-sage ring-2 ring-forest-sage/40"
                    : "border-forest-border opacity-75 hover:border-forest-sage/50 hover:opacity-100 motion-safe:hover:-translate-y-0.5"
                }`}
              >
                <Image
                  src={img.imageUrl}
                  alt={img.altText || productName}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
