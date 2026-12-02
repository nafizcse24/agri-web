import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { z } from "zod";

export const metadata: Metadata = {
  title: "অর্ডার নিশ্চিত হয়েছে · Order Confirmation",
  description: "Your Shikor Cash on Delivery order confirmation details.",
};

interface OrderConfirmationPageProps {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string }>;
}

async function OrderConfirmationContent({
  params,
  searchParams,
}: OrderConfirmationPageProps) {
  const [{ orderNumber }, { token }] = await Promise.all([
    params,
    searchParams,
  ]);

  const parsedToken = z.string().uuid().safeParse(token);
  if (!parsedToken.success) {
    notFound();
  }

  const admin = createSupabaseAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select(
      `
      id, order_number, customer_name, customer_phone,
      division, district, upazila, delivery_address, customer_note,
      subtotal_poisha, discount_total_poisha, delivery_charge_poisha, grand_total_poisha,
      payment_method, payment_status, order_status, courier_name, consignment_id, tracking_url, shipped_at, created_at,
      order_items (
        id, product_name_snapshot, unit_price_snapshot_poisha,
        quantity, line_total_poisha, unit_label_snapshot
      )
    `,
    )
    .eq("order_number", decodeURIComponent(orderNumber))
    .eq("confirmation_token", parsedToken.data)
    .maybeSingle();

  if (error || !order) {
    notFound();
  }

  const items = (
    order as unknown as {
      order_items: Array<{
        id: string;
        product_name_snapshot: string;
        unit_price_snapshot_poisha: number;
        quantity: number;
        line_total_poisha: number;
        unit_label_snapshot: string;
      }>;
    }
  ).order_items;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-primary/25 bg-white p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
          <CheckCircle2 className="size-8 text-harvest-orange" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
          Order Confirmed
        </p>
        <h1 className="font-bangla mt-1 text-3xl font-bold text-foreground">
          ধন্যবাদ! আপনার অর্ডারটি গৃহীত হয়েছে
        </h1>
        <p className="font-bangla mt-2 text-sm text-muted-foreground">
          আমাদের টিম শীঘ্রই ফোনে যোগাযোগ করে কুরিয়ারের মাধ্যমে আপনার পার্সেলটি
          পাঠিয়ে দেবে।
        </p>

        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/60 px-5 py-3">
          <span className="text-xs text-muted-foreground">Order Number:</span>
          <span className="font-mono text-base font-bold text-primary">
            {order.order_number}
          </span>
          <Badge variant="orange" className="capitalize">
            {order.order_status}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
          <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-foreground">
            <MapPin className="size-4 text-harvest-orange" />
            <span>ডেলিভারি ঠিকানা · Delivery</span>
          </h2>
          <div className="space-y-1 text-sm text-foreground">
            <p className="font-bangla font-semibold">{order.customer_name}</p>
            <p className="flex items-center gap-1.5 tabular-nums text-muted-foreground">
              <Phone className="size-3.5 text-primary" />
              <span>{order.customer_phone}</span>
            </p>
            <p className="font-bangla pt-1 text-muted-foreground">
              {order.delivery_address}
            </p>
            <p className="text-xs text-primary">
              {order.upazila}, {order.district}, {order.division}
            </p>
            {order.customer_note ? (
              <p className="font-bangla pt-1 text-xs italic text-muted-foreground">
                Note: {order.customer_note}
              </p>
            ) : null}
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
          <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-foreground">
            <ShieldCheck className="size-4 text-primary" />
            <span>পেমেন্ট ও স্ট্যাটাস · Payment</span>
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Payment Method</dt>
              <dd className="font-semibold text-foreground">
                Cash on Delivery (COD)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Order Status</dt>
              <dd className="capitalize font-semibold text-primary">
                {order.order_status}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Payable on Delivery</dt>
              <dd className="tabular-nums font-bold text-harvest-orange">
                {formatBDT(order.grand_total_poisha)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {order.courier_name || order.consignment_id ? (
        <section className="space-y-2 rounded-2xl border border-primary/25 bg-secondary/50 p-5 text-sm">
          <h2 className="font-bangla flex items-center gap-2 font-bold text-primary">
            <Truck className="size-4 text-harvest-orange" />
            <span>কুরিয়ার ও ট্র্যাকিং তথ্য · Courier Tracking</span>
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              {order.courier_name ? (
                <p>
                  Courier: <strong>{order.courier_name}</strong>
                </p>
              ) : null}
              {order.consignment_id ? (
                <p>
                  Consignment ID:{" "}
                  <strong className="font-mono">{order.consignment_id}</strong>
                </p>
              ) : null}
            </div>
            {order.tracking_url ? (
              <a
                href={order.tracking_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-semibold text-white hover:bg-forest-bg"
              >
                <span>Track Parcel</span>
                <ExternalLink className="size-3.5" />
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Item Snapshots */}
      <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
        <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-foreground">
          <PackageCheck className="size-4 text-primary" />
          <span>অর্ডার করা পণ্য · Order Items</span>
        </h2>

        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-bangla font-medium text-foreground">
                  {item.product_name_snapshot}
                </p>
                <p className="tabular-nums text-xs text-muted-foreground">
                  {item.quantity} × {formatBDT(item.unit_price_snapshot_poisha)}{" "}
                  / {item.unit_label_snapshot}
                </p>
              </div>
              <span className="tabular-nums font-semibold text-foreground">
                {formatBDT(item.line_total_poisha)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatBDT(order.subtotal_poisha)}</dd>
          </div>
          {order.discount_total_poisha > 0 ? (
            <div className="flex justify-between text-heritage-red">
              <dt>Discount</dt>
              <dd className="tabular-nums">
                -{formatBDT(order.discount_total_poisha)}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery Charge</dt>
            <dd className="tabular-nums">
              {formatBDT(order.delivery_charge_poisha)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
            <dt>Grand Total</dt>
            <dd className="tabular-nums text-primary">
              {formatBDT(order.grand_total_poisha)}
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="orange" size="lg" render={<Link href="/shop" />}>
          <span className="font-bangla">আরও কেনাকাটা করুন · Continue Shopping</span>
          <ArrowRight className="size-4" />
        </Button>
        <Button variant="outline" size="lg" render={<Link href="/" />}>
          <span className="font-bangla">হোমে ফিরে যান</span>
        </Button>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage(
  props: OrderConfirmationPageProps,
) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-4 py-12">
          <div className="h-80 animate-pulse rounded-3xl bg-muted" />
        </div>
      }
    >
      <OrderConfirmationContent {...props} />
    </Suspense>
  );
}
