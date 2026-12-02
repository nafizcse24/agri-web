"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/utils/currency";
import { useCart } from "@/components/cart/cart-provider";

interface ProductPurchaseBoxProps {
  productId: string;
  slug: string;
  productNameBn: string;
  productName: string;
  imageUrl: string | null;
  weightOrSize: string;
  regularPricePoisha: number;
  unitPricePoisha: number;
  unitLabel: string;
  stockQuantity: number;
}

/**
 * Product quantity selector and Add to Cart interaction box wired to CartProvider.
 */
export function ProductPurchaseBox({
  productId,
  slug,
  productNameBn,
  productName,
  imageUrl,
  weightOrSize,
  regularPricePoisha,
  unitPricePoisha,
  unitLabel,
  stockQuantity,
}: ProductPurchaseBoxProps) {
  const { addItem } = useCart();
  const isOutOfStock = stockQuantity <= 0;
  const maxQty = Math.max(1, stockQuantity);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  function decrement() {
    setQuantity((q) => Math.max(1, q - 1));
    setAddedFeedback(false);
  }

  function increment() {
    setQuantity((q) => Math.min(maxQty, q + 1));
    setAddedFeedback(false);
  }

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(
      {
        productId,
        slug,
        name: productName,
        nameBn: productNameBn,
        imageUrl,
        unitLabel,
        weightOrSize,
        unitPricePoisha,
        regularPricePoisha,
        maxStock: stockQuantity,
      },
      quantity,
    );
    setAddedFeedback(true);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-bangla text-xs font-medium text-muted-foreground">
            পরিমাণ ({unitLabel}) · Quantity
          </p>
          <div className="inline-flex items-center rounded-xl border border-border bg-secondary/60 p-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={isOutOfStock || quantity <= 1}
              onClick={decrement}
              aria-label="Decrease quantity"
            >
              <Minus className="size-3.5" />
            </Button>
            <span className="min-w-10 text-center tabular-nums text-sm font-semibold text-foreground">
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={isOutOfStock || quantity >= maxQty}
              onClick={increment}
              aria-label="Increase quantity"
            >
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="text-right">
          <p className="font-bangla text-xs text-muted-foreground">
            সর্বমোট · Subtotal
          </p>
          <p className="tabular-nums text-xl font-bold text-primary">
            {formatBDT(unitPricePoisha * quantity)}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant={isOutOfStock ? "outline" : "orange"}
        size="lg"
        disabled={isOutOfStock}
        onClick={handleAddToCart}
        className="font-bangla w-full text-base"
      >
        <ShoppingBag className="size-4" />
        <span>
          {isOutOfStock
            ? "বর্তমানে স্টক নেই · Out of Stock"
            : `কার্টে যোগ করুন · Add to Cart`}
        </span>
      </Button>

      {addedFeedback ? (
        <div
          role="status"
          className="font-bangla flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-secondary px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
        >
          <span className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-primary" />
            <span>
              <strong>{productNameBn || productName}</strong> ({quantity}{" "}
              {unitLabel}) কার্টে যোগ হয়েছে।
            </span>
          </span>
          <Link
            href="/cart"
            className="font-semibold text-harvest-orange hover:underline"
          >
            কার্ট ও চেকআউট →
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2.5 border-t border-border pt-3.5 text-xs text-muted-foreground sm:grid-cols-2">
        <p className="font-bangla flex items-center gap-2">
          <Truck className="size-4 shrink-0 text-harvest-orange" />
          <span>ঢাকা ৳৭০ · ঢাকার বাইরে ৳১৩০</span>
        </p>
        <p className="font-bangla flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0 text-primary" />
          <span>ক্যাশ অন ডেলিভারি (COD) সুবিধা</span>
        </p>
      </div>
    </div>
  );
}
