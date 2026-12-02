import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { getAdminDashboardMetrics } from "@/lib/services/admin";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const metrics = await getAdminDashboardMetrics();

  const maxMonthlyRevenue = Math.max(
    1,
    ...metrics.monthlySales.map((m) => m.revenuePoisha),
  );

  const kpis = [
    {
      label: "Total Revenue",
      value: formatBDT(metrics.totalRevenuePoisha),
      sub: "Excludes cancelled & returned",
      icon: DollarSign,
      accent: "text-harvest-orange",
    },
    {
      label: "Total Orders",
      value: String(metrics.totalOrders),
      sub: `${metrics.pendingOrders} pending · ${metrics.deliveredOrders} delivered`,
      icon: ShoppingBag,
      accent: "text-primary",
    },
    {
      label: "Active Products",
      value: `${metrics.activeProducts} / ${metrics.totalProducts}`,
      sub: "Active vs total catalog",
      icon: Package,
      accent: "text-primary",
    },
    {
      label: "Pending Orders",
      value: String(metrics.pendingOrders),
      sub: "Awaiting confirmation",
      icon: Clock,
      accent: metrics.pendingOrders > 0 ? "text-harvest-orange" : "text-primary",
    },
    {
      label: "Delivered Orders",
      value: String(metrics.deliveredOrders),
      sub: "Completed nationwide",
      icon: CheckCircle2,
      accent: "text-primary",
    },
    {
      label: "Low Stock Alerts",
      value: String(metrics.lowStockProducts.length),
      sub: "Active items with ≤ 5 stock",
      icon: AlertTriangle,
      accent:
        metrics.lowStockProducts.length > 0
          ? "text-heritage-red"
          : "text-primary",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Admin Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shikor Store Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" render={<Link href="/admin/categories" />}>
            Manage Categories
          </Button>
          <Button variant="orange" size="sm" render={<Link href="/admin/products/new" />}>
            <Plus className="size-4" />
            <span>Add Product</span>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-border bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {kpi.label}
                </span>
                <span className="flex size-9 items-center justify-center rounded-xl bg-secondary">
                  <Icon className={`size-4 ${kpi.accent}`} />
                </span>
              </div>
              <p className="mt-3 tabular-nums text-2xl font-bold text-foreground">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Sales Overview */}
        <section className="rounded-2xl border border-border bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Sales Overview
              </h2>
              <p className="text-xs text-muted-foreground">
                Monthly non-cancelled order revenue (BDT)
              </p>
            </div>
          </div>

          {metrics.monthlySales.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border bg-secondary/40 p-8 text-center text-xs text-muted-foreground">
              No orders recorded yet. Sales bars will appear automatically once
              customers place orders in Phase 6.
            </div>
          ) : (
            <div className="mt-6 flex h-44 items-end gap-3 border-b border-border pb-2">
              {metrics.monthlySales.map((bar) => {
                const heightPct = Math.max(
                  8,
                  Math.round((bar.revenuePoisha / maxMonthlyRevenue) * 100),
                );
                return (
                  <div
                    key={bar.label}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="tabular-nums text-[10px] font-medium text-muted-foreground">
                      {formatBDT(bar.revenuePoisha)}
                    </span>
                    <div className="flex h-28 w-full items-end">
                      <div
                        className="w-full rounded-t-lg bg-primary transition-all hover:bg-harvest-orange"
                        style={{ height: `${heightPct}%` }}
                        title={`${bar.label}: ${formatBDT(bar.revenuePoisha)} (${bar.ordersCount} orders)`}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Low Stock Alert Table */}
        <section className="rounded-2xl border border-border bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Low-Stock Products
              </h2>
              <p className="text-xs text-muted-foreground">
                Active items with 5 or fewer units left
              </p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-harvest-orange"
            >
              <span>All Products</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {metrics.lowStockProducts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border bg-secondary/40 p-8 text-center text-xs text-muted-foreground">
              All active products are well stocked.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {metrics.lowStockProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-bangla truncate text-sm font-semibold text-foreground">
                      {item.nameBn}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.name}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <Badge
                      variant={item.stockQuantity === 0 ? "destructive" : "warning"}
                      className="tabular-nums"
                    >
                      {item.stockQuantity === 0
                        ? "Out of Stock"
                        : `${item.stockQuantity} left`}
                    </Badge>
                    <Button
                      variant="outline"
                      size="xs"
                      render={<Link href={`/admin/products/${item.id}/edit`} />}
                    >
                      Restock
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Recent Orders
            </h2>
            <p className="text-xs text-muted-foreground">
              Latest customer orders (full order &amp; courier workflow coming in Phase 7)
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-harvest-orange"
          >
            <span>All Orders</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {metrics.recentOrders.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-secondary/40 p-8 text-center text-xs text-muted-foreground">
            No orders placed yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2.5 pr-4">Order #</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Phone</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {metrics.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-primary">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="hover:text-harvest-orange hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="font-bangla py-3 pr-4">{order.customerName}</td>
                    <td className="py-3 pr-4 tabular-nums text-xs text-muted-foreground">
                      {order.customerPhone}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="sage" className="capitalize">
                        {order.orderStatus}
                      </Badge>
                    </td>
                    <td className="py-3 text-right tabular-nums font-semibold">
                      {formatBDT(order.grandTotalPoisha)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
