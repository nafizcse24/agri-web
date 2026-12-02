import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MapPin,
  PackageCheck,
  Phone,
  RotateCcw,
} from "lucide-react";
import { getAdminOrderById } from "@/lib/services/orders";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { AdminOrderEditor } from "@/components/admin/admin-order-editor";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;
  const order = await getAdminOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-harvest-orange"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-foreground">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.orderStatus} />
            {order.stockRestored ? (
              <Badge variant="outline" className="gap-1 text-heritage-red">
                <RotateCcw className="size-3" />
                <span>Stock Restored</span>
              </Badge>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Placed on {order.createdAt.slice(0, 10)} · Payment:{" "}
            <span className="font-semibold uppercase">
              {order.paymentMethod}
            </span>{" "}
            ({order.paymentStatus})
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-muted-foreground">Grand Total</p>
          <p className="tabular-nums text-2xl font-bold text-primary">
            {formatBDT(order.grandTotalPoisha)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Customer, Items & History */}
        <div className="space-y-6 lg:col-span-5">
          <section className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <MapPin className="size-4 text-harvest-orange" />
              <span>Customer &amp; Delivery Address</span>
            </h2>
            <div className="space-y-1.5 text-sm">
              <p className="font-bangla text-base font-semibold text-foreground">
                {order.customerName}
              </p>
              <p className="flex items-center gap-1.5 tabular-nums text-muted-foreground">
                <Phone className="size-3.5 text-primary" />
                <span>{order.customerPhone}</span>
              </p>
              <p className="font-bangla pt-1 text-foreground">
                {order.deliveryAddress}
              </p>
              <p className="text-xs font-medium text-primary">
                {order.upazila}, {order.district}, {order.division}
              </p>
              {order.customerNote ? (
                <div className="mt-2 rounded-xl border border-border bg-secondary/50 p-3 text-xs">
                  <span className="font-semibold text-foreground">
                    Customer Note:{" "}
                  </span>
                  <span className="font-bangla text-muted-foreground">
                    {order.customerNote}
                  </span>
                </div>
              ) : null}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <PackageCheck className="size-4 text-primary" />
              <span>Items &amp; Price Snapshots</span>
            </h2>

            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 text-sm"
                >
                  <div>
                    <p className="font-bangla font-medium text-foreground">
                      {item.productNameSnapshot}
                    </p>
                    <p className="tabular-nums text-xs text-muted-foreground">
                      {item.quantity} ×{" "}
                      {formatBDT(item.unitPriceSnapshotPoisha)} /{" "}
                      {item.unitLabelSnapshot}
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold">
                    {formatBDT(item.lineTotalPoisha)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 border-t border-border pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">
                  {formatBDT(order.subtotalPoisha)}
                </dd>
              </div>
              {order.discountTotalPoisha > 0 ? (
                <div className="flex justify-between text-heritage-red">
                  <dt>Discount</dt>
                  <dd className="tabular-nums">
                    -{formatBDT(order.discountTotalPoisha)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery Charge</dt>
                <dd className="tabular-nums">
                  {formatBDT(order.deliveryChargePoisha)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-bold">
                <dt>Grand Total</dt>
                <dd className="tabular-nums text-primary">
                  {formatBDT(order.grandTotalPoisha)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Clock className="size-4 text-primary" />
              <span>Status History</span>
            </h2>
            {order.statusHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No status changes recorded yet beyond initial placement.
              </p>
            ) : (
              <ul className="space-y-3">
                {order.statusHistory.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold capitalize text-primary">
                        {entry.fromStatus
                          ? `${entry.fromStatus} → ${entry.toStatus}`
                          : entry.toStatus}
                      </span>
                      <span className="tabular-nums text-[11px] text-muted-foreground">
                        {entry.createdAt.slice(0, 16).replace("T", " ")}
                      </span>
                    </div>
                    {entry.note ? (
                      <p className="mt-1 text-muted-foreground">{entry.note}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Status & Courier Form */}
        <div className="lg:col-span-7">
          <AdminOrderEditor order={order} />
        </div>
      </div>
    </div>
  );
}
