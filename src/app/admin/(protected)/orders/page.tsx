import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { getAdminOrders } from "@/lib/services/orders";
import { formatBDT } from "@/lib/utils/currency";
import { AdminOrdersFilters } from "@/components/admin/admin-orders-filters";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

interface AdminOrdersPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const status = params.status?.trim() ?? "all";
  const dateFrom = params.from?.trim() ?? "";
  const dateTo = params.to?.trim() ?? "";

  const orders = await getAdminOrders({
    search,
    status,
    dateFrom,
    dateTo,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Fulfillment &amp; Courier
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Order Management
          </h1>
        </div>
        <span className="tabular-nums text-xs font-medium text-muted-foreground">
          {orders.length} order(s)
        </span>
      </div>

      <AdminOrdersFilters
        initialSearch={search}
        initialStatus={status}
        initialDateFrom={dateFrom}
        initialDateTo={dateTo}
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="size-5" />}
          title="No orders match your filters"
          description="Try clearing search or date filters, or wait for customers to place Cash on Delivery orders."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Courier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-secondary/20">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-xs font-bold text-primary hover:text-harvest-orange hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-[11px] text-muted-foreground">
                      {order.createdAt.slice(0, 10)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bangla font-semibold text-foreground">
                      {order.customerName}
                    </p>
                    <p className="tabular-nums text-xs text-muted-foreground">
                      {order.customerPhone}
                    </p>
                  </td>
                  <td className="font-bangla px-4 py-3 text-xs text-muted-foreground">
                    {order.upazila}, {order.district}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {order.courierName ? (
                      <div>
                        <p className="font-medium text-foreground">
                          {order.courierName}
                        </p>
                        {order.consignmentId ? (
                          <p className="font-mono text-[11px] text-muted-foreground">
                            {order.consignmentId}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Not assigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.orderStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize text-[11px]">
                      {order.paymentMethod.toUpperCase()} · {order.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-primary">
                    {formatBDT(order.grandTotalPoisha)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="xs"
                      render={<Link href={`/admin/orders/${order.id}`} />}
                    >
                      <span>Manage</span>
                      <ArrowRight className="size-3" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
