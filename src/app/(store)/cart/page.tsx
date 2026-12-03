"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sprout,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { revalidateCartItemsAction } from "@/lib/actions/checkout";
import { formatBDT } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type {
  CartValidationAdjustment,
  StoreDeliveryConfig,
} from "@/types/cart";

export default function CartPage() {
  const {
    items,
    isHydrated,
    subtotalPoisha,
    updateQuantity,
    removeItem,
    clearCart,
    replaceItems,
  } = useCart();

  const [adjustments, setAdjustments] = useState<CartValidationAdjustment[]>([]);
  const [deliveryConfig, setDeliveryConfig] = useState<StoreDeliveryConfig>({
    defaultDeliveryChargePoisha: 13000,
    insideDhakaDeliveryChargePoisha: 7000,
    outsideDhakaDeliveryChargePoisha: 13000,
    freeDeliveryThresholdPoisha: null,
  });
  const [hasValidated, setHasValidated] = useState(false);

  useEffect(() => {
    if (!isHydrated || hasValidated) return;
    let active = true;

    async function syncCart() {
      const payload = items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      const res = await revalidateCartItemsAction(payload);
      if (!active) return;

      setDeliveryConfig(res.deliveryConfig);
      if (payload.length > 0) {
        replaceItems(res.items);
        setAdjustments(res.adjustments);
      }
      setHasValidated(true);
    }

    syncCart();
    return () => {
      active = false;
    };
  }, [isHydrated, hasValidated, items, replaceItems]);

  if (!isHydrated) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Shopping Cart
          </p>
          <h1 className="font-bangla mt-1 text-3xl font-bold tracking-tight text-foreground">
            আপনার শপিং কার্ট
          </h1>
        </div>

        {items.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="font-bangla text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
          >
            <Trash2 className="size-3.5" />
            <span>সব মুছুন · Clear Cart</span>
          </Button>
        ) : null}
      </div>

      {adjustments.length > 0 ? (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-harvest-orange/30 bg-harvest-orange-soft px-4 py-3 text-xs text-[#9A3412]"
        >
          {adjustments.map((adj, idx) => (
            <p key={`${adj.productId}-${idx}`} className="font-bangla">
              • {adj.message}
            </p>
          ))}
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-5" />}
          title="আপনার কার্টটি বর্তমানে খালি · Your cart is empty"
          description="শিকড়ের খাঁটি খাবার, কৃষি পণ্য বা হস্তশিল্প কার্টে যোগ করে অর্ডার সম্পন্ন করুন।"
          action={
            <Button variant="orange" size="lg" render={<Link href="/shop" />}>
              <span className="font-bangla">কেনাকাটা শুরু করুন · Browse Shop</span>
              <ArrowRight className="size-4" />
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Sprout className="size-6 text-primary/60" />
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-bangla block text-base font-semibold text-foreground hover:text-primary"
                    >
                      {item.nameBn}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.name} · {item.weightOrSize}
                    </p>
                    <p className="tabular-nums text-sm font-bold text-primary">
                      {formatBDT(item.unitPricePoisha)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / {item.unitLabel}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-border bg-secondary/60 p-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="min-w-8 text-center tabular-nums text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      disabled={item.quantity >= item.maxStock}
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>

                  <p className="min-w-20 text-right tabular-nums text-base font-bold text-foreground">
                    {formatBDT(item.unitPricePoisha * item.quantity)}
                  </p>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remove ${item.name}`}
                    className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <h2 className="font-bangla text-lg font-bold text-foreground">
                অর্ডার সারাংশ · Summary
              </h2>

              <dl className="space-y-3 border-y border-border py-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="font-bangla text-muted-foreground">
                    সাবটোটাল · Subtotal
                  </dt>
                  <dd className="tabular-nums font-semibold text-foreground">
                    {formatBDT(subtotalPoisha)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="font-bangla text-muted-foreground">
                    ডেলিভারি (ঢাকার ভেতরে)
                  </dt>
                  <dd className="tabular-nums font-medium text-foreground">
                    {formatBDT(deliveryConfig.insideDhakaDeliveryChargePoisha)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="font-bangla text-muted-foreground">
                    ডেলিভারি (ঢাকার বাইরে)
                  </dt>
                  <dd className="tabular-nums font-medium text-foreground">
                    {formatBDT(deliveryConfig.outsideDhakaDeliveryChargePoisha)}
                  </dd>
                </div>
              </dl>

              <p className="font-bangla text-xs leading-relaxed text-muted-foreground">
                চেকআউটে জেলা নির্বাচন ও কুপন প্রয়োগের পর চূড়ান্ত মোট হিসাব প্রদর্শিত হবে। অর্ডার সম্পন্ন করার আগে গুগল অ্যাকাউন্ট দিয়ে সাইন ইন প্রয়োজন হবে।
              </p>

              <Button
                variant="orange"
                size="lg"
                render={<Link href="/checkout" />}
                className="font-bangla w-full text-base"
              >
                <span>চেকআউট করুন · Proceed to Checkout</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
