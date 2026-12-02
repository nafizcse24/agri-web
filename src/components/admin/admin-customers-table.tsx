"use client";

import Link from "next/link";
import { useState } from "react";
import { History, Search, Users } from "lucide-react";
import type { AdminCustomerSummary } from "@/lib/services/admin";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AdminCustomersTableProps {
  customers: AdminCustomerSummary[];
}

/**
 * Admin-only customer directory derived from order records with search and order history modal.
 */
export function AdminCustomersTable({ customers }: AdminCustomersTableProps) {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<AdminCustomerSummary | null>(null);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.latestLocation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name or phone..."
            className="pl-9"
          />
        </div>
        <p className="tabular-nums text-xs text-muted-foreground">
          {filtered.length} customer(s)
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-5" />}
          title="No customer records found"
          description="Customer profiles appear automatically here as guest orders are placed through checkout (Phase 6)."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((customer) => (
                <tr key={customer.phone} className="hover:bg-secondary/20">
                  <td className="font-bangla px-4 py-3 font-semibold text-foreground">
                    {customer.name}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-xs text-muted-foreground">
                    {customer.phone}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {customer.latestLocation}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <Badge variant="sage">{customer.totalOrders}</Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums font-semibold text-primary">
                    {formatBDT(customer.totalSpentPoisha)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <History className="size-3" />
                      <span>Orders</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => {
          if (!open) setSelectedCustomer(null);
        }}
      >
        <DialogContent className="border border-border bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-bangla">
              {selectedCustomer?.name} — Order History
            </DialogTitle>
            <DialogDescription className="tabular-nums">
              {selectedCustomer?.phone} · {selectedCustomer?.latestLocation}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-80 space-y-2 overflow-y-auto">
            {(selectedCustomer?.orders ?? []).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-mono text-xs font-semibold text-primary hover:text-harvest-orange hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-[11px] text-muted-foreground">
                    {order.createdAt.slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Badge variant="outline" className="capitalize">
                    {order.orderStatus}
                  </Badge>
                  <span className="tabular-nums font-semibold">
                    {formatBDT(order.grandTotalPoisha)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
