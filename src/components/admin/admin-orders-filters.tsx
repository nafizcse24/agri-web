"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ORDER_STATUS_VALUES } from "@/lib/validations/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminOrdersFiltersProps {
  initialSearch: string;
  initialStatus: string;
  initialDateFrom: string;
  initialDateTo: string;
}

/**
 * URL-driven search, status, and date range filters for /admin/orders.
 */
export function AdminOrdersFilters({
  initialSearch,
  initialStatus,
  initialDateFrom,
  initialDateTo,
}: AdminOrdersFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);

  function pushParams(overrides: {
    search?: string;
    status?: string;
    from?: string;
    to?: string;
  }) {
    const qs = new URLSearchParams();
    const s = ("search" in overrides ? overrides.search : search) ?? "";
    const st = ("status" in overrides ? overrides.status : initialStatus) ?? "all";
    const f = ("from" in overrides ? overrides.from : dateFrom) ?? "";
    const t = ("to" in overrides ? overrides.to : dateTo) ?? "";

    if (s.trim()) qs.set("q", s.trim());
    if (st && st !== "all") qs.set("status", st);
    if (f) qs.set("from", f);
    if (t) qs.set("to", t);

    const qStr = qs.toString();
    router.push(qStr ? `/admin/orders?${qStr}` : "/admin/orders");
  }

  function handleClear() {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    router.push("/admin/orders");
  }

  const hasFilters =
    Boolean(initialSearch) ||
    (Boolean(initialStatus) && initialStatus !== "all") ||
    Boolean(initialDateFrom) ||
    Boolean(initialDateTo);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
      <div className="grid gap-3 lg:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushParams({ search });
          }}
          className="flex gap-2 lg:col-span-5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # (SHK-...) or customer phone..."
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="orange">
            Search
          </Button>
        </form>

        <div className="lg:col-span-3">
          <Select
            value={initialStatus || "all"}
            onValueChange={(val) => pushParams({ status: val ?? "all" })}
          >
            <SelectTrigger aria-label="Filter by order status" className="w-full bg-white">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {ORDER_STATUS_VALUES.map((st) => (
                <SelectItem key={st} value={st} className="capitalize">
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushParams({ from: dateFrom, to: dateTo });
          }}
          className="flex flex-wrap items-center gap-2 lg:col-span-4"
        >
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            className="h-9 flex-1 text-xs"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            className="h-9 flex-1 text-xs"
          />
          <Button type="submit" variant="outline" size="sm">
            Filter
          </Button>
        </form>
      </div>

      {hasFilters ? (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleClear}
            className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
          >
            <X className="size-3" />
            <span>Reset Filters</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
