"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Package } from "lucide-react";
import {
  ProductCard,
  type ProductCardItem,
} from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useCart } from "@/components/cart/cart-provider";
import { toCartPayload } from "@/lib/utils/cart";

interface ProductShowcaseSectionProps {
  id?: string;
  eyebrow: string;
  titleBn: string;
  subtitleBn: string;
  viewAllHref?: string;
  viewAllLabelBn?: string;
  products: ProductCardItem[];
}

/**
 * Reusable homepage product grid section wired to persistent Cart state.
 */
export function ProductShowcaseSection({
  id,
  eyebrow,
  titleBn,
  subtitleBn,
  viewAllHref = "/shop",
  viewAllLabelBn = "সব দেখুন",
  products,
}: ProductShowcaseSectionProps) {
  const { addItem } = useCart();
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  return (
    <section
      id={id}
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            {eyebrow}
          </p>
          <h2 className="font-bangla text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {titleBn}
          </h2>
          <p className="font-bangla text-sm text-muted-foreground">
            {subtitleBn}
          </p>
        </div>

        <Link
          href={viewAllHref}
          className="group font-bangla inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-harvest-orange"
        >
          <span>{viewAllLabelBn}</span>
          <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>

      {lastAddedName ? (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-secondary px-4 py-2.5 text-xs text-foreground"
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

      {products.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Package className="size-6" />}
            title="নতুন পণ্য শীঘ্রই যুক্ত হচ্ছে · Products Coming Soon"
            description="আমাদের খাঁটি আঞ্চলিক সংগ্রহ শীঘ্রই স্টোরে যুক্ত করা হবে। অ্যাডমিন প্যানেল থেকে নতুন পণ্য প্রকাশ করুন।"
            action={
              <Button render={<Link href="/shop" />} variant="outline" size="sm">
                শপ দেখুন · Browse Shop
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
      )}
    </section>
  );
}
