"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import {
  ProductCard,
  type ProductCardItem,
} from "@/components/products/product-card";
import { useCart } from "@/components/cart/cart-provider";
import { toCartPayload } from "@/lib/utils/cart";

interface CatalogProductGridProps {
  products: ProductCardItem[];
  resetHref?: string;
}

/**
 * Responsive product grid with empty-filter recovery and persistent Cart actions.
 */
export function CatalogProductGrid({
  products,
  resetHref = "/shop",
}: CatalogProductGridProps) {
  const { addItem } = useCart();
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  if (products.length === 0) {
    return (
      <EmptyState
        title="কোনো পণ্য পাওয়া যায়নি · No products found"
        description="আপনার সার্চ বা ফিল্টারের সাথে মিলে এমন কোনো পণ্য পাওয়া যায়নি। অন্য কীওয়ার্ড বা ফিল্টার দিয়ে আবার চেষ্টা করুন।"
        action={
          <Button variant="orange" size="sm" render={<Link href={resetHref} />}>
            সব ফিল্টার রিসেট করুন
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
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
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={(item) => {
              addItem(toCartPayload(item), 1);
              setLastAddedName(item.nameBn ?? item.name);
            }}
          />
        ))}
      </div>
    </div>
  );
}
