"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  ProductCard,
  type ProductCardItem,
} from "@/components/products/product-card";
import { useCart } from "@/components/cart/cart-provider";
import { toCartPayload } from "@/lib/utils/cart";

interface RelatedProductsSectionProps {
  products: ProductCardItem[];
  categorySlug: string;
}

/**
 * Related products grid displayed at the bottom of Product Detail pages.
 */
export function RelatedProductsSection({
  products,
  categorySlug,
}: RelatedProductsSectionProps) {
  const { addItem } = useCart();
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  if (products.length === 0) return null;

  return (
    <section className="space-y-6 border-t border-border pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Related Products
          </p>
          <h2 className="font-bangla text-2xl font-bold text-foreground">
            একই ধরনের আরও পণ্য
          </h2>
        </div>

        <Link
          href={`/category/${categorySlug}`}
          className="font-bangla inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-harvest-orange"
        >
          <span>সব দেখুন</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {lastAddedName ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-secondary px-4 py-2.5 text-xs text-foreground"
        >
          <span className="font-bangla flex items-center gap-2">
            <Check className="size-4 shrink-0 text-primary" />
            <span>
              <strong>{lastAddedName}</strong> কার্টে যোগ হয়েছে।
            </span>
          </span>
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="font-bangla font-semibold text-harvest-orange hover:underline"
            >
              কার্ট দেখুন →
            </Link>
            <button
              type="button"
              onClick={() => setLastAddedName(null)}
              className="text-muted-foreground hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((item) => (
          <ProductCard
            key={item.id}
            product={item}
            onAddToCart={(clicked) => {
              addItem(toCartPayload(clicked), 1);
              setLastAddedName(clicked.nameBn ?? clicked.name);
            }}
          />
        ))}
      </div>
    </section>
  );
}
