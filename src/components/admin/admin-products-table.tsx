"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown, Edit, Eye, EyeOff, Search, Star, Trash2 } from "lucide-react";
import type { AdminProductRow } from "@/lib/services/admin";
import {
  deleteOrArchiveProductAction,
  toggleProductFlagAction,
} from "@/lib/actions/admin";
import { setHeroFeaturedProductAction } from "@/lib/actions/offer";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminProductsTableProps {
  products: AdminProductRow[];
  heroProductId?: string | null;
}

/**
 * Interactive admin product catalog table with search, quick toggles, Most Featured Hero spotlight, and safe delete/archive.
 */
export function AdminProductsTable({
  products,
  heroProductId = null,
}: AdminProductsTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.nameBn.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  async function handleToggle(
    id: string,
    field: "is_active" | "is_featured",
    nextVal: boolean,
  ) {
    setBusyId(id);
    const res = await toggleProductFlagAction(id, field, nextVal);
    setBusyId(null);
    setFeedback(res.message);
    router.refresh();
  }

  async function handleHeroSpotlight(product: AdminProductRow) {
    const isCurrentHero = heroProductId === product.id;
    setBusyId(product.id);
    const res = await setHeroFeaturedProductAction(
      isCurrentHero ? null : product.id,
    );
    setBusyId(null);
    setFeedback(res.message);
    router.refresh();
  }

  async function handleDeleteOrArchive(product: AdminProductRow) {
    if (
      !window.confirm(
        `Delete or archive "${product.name}"? Products linked to past orders are safely archived instead of deleted.`,
      )
    ) {
      return;
    }
    setBusyId(product.id);
    const res = await deleteOrArchiveProductAction(product.id);
    setBusyId(null);
    setFeedback(res.message);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, or category..."
            className="pl-9"
          />
        </div>
        <p className="tabular-nums text-xs text-muted-foreground">
          Showing {filtered.length} of {products.length} products
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className="rounded-xl border border-primary/25 bg-secondary px-4 py-2.5 text-xs font-medium text-primary"
        >
          {feedback}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((product) => {
              const thumb = product.images[0]?.imageUrl;
              const isBusy = busyId === product.id;

              return (
                <tr key={product.id} className="hover:bg-secondary/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                        {thumb ? (
                          <Image
                            src={thumb}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-bangla truncate font-semibold text-foreground">
                            {product.nameBn}
                          </p>
                          {heroProductId === product.id ? (
                            <Badge variant="orange" className="gap-1 text-[10px]">
                              <Crown className="size-2.5" />
                              Most Featured
                            </Badge>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {product.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="font-bangla px-4 py-3 text-xs text-muted-foreground">
                    {product.categoryNameBn}
                  </td>

                  <td className="px-4 py-3 tabular-nums">
                    {product.discountPricePoisha !== null ? (
                      <div className="flex flex-col">
                        <span className="font-semibold text-primary">
                          {formatBDT(product.discountPricePoisha)}
                        </span>
                        <span className="text-[11px] text-muted-foreground line-through">
                          {formatBDT(product.regularPricePoisha)}
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold text-foreground">
                        {formatBDT(product.regularPricePoisha)}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        product.stockQuantity === 0
                          ? "destructive"
                          : product.stockQuantity <= 5
                            ? "warning"
                            : "success"
                      }
                      className="tabular-nums"
                    >
                      {product.stockQuantity} {product.unitLabel}
                    </Badge>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant={product.isActive ? "secondary" : "outline"}
                        size="xs"
                        disabled={isBusy}
                        onClick={() =>
                          handleToggle(product.id, "is_active", !product.isActive)
                        }
                        title="Toggle Active Status"
                      >
                        {product.isActive ? (
                          <>
                            <Eye className="size-3 text-primary" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3 text-muted-foreground" />
                            <span>Inactive</span>
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant={product.isFeatured ? "orange" : "outline"}
                        size="icon-xs"
                        disabled={isBusy}
                        onClick={() =>
                          handleToggle(
                            product.id,
                            "is_featured",
                            !product.isFeatured,
                          )
                        }
                        title="Toggle Featured"
                        aria-label="Toggle Featured"
                      >
                        <Star className="size-3" />
                      </Button>

                      <Button
                        type="button"
                        variant={heroProductId === product.id ? "default" : "outline"}
                        size="icon-xs"
                        disabled={isBusy}
                        onClick={() => handleHeroSpotlight(product)}
                        title={
                          heroProductId === product.id
                            ? "Unpin Most Featured (Hero Spotlight)"
                            : "Make Most Featured (Pin to Homepage Hero Card)"
                        }
                        aria-label="Set Most Featured Hero Spotlight"
                      >
                        <Crown className="size-3" />
                      </Button>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="xs"
                        render={<Link href={`/admin/products/${product.id}/edit`} />}
                      >
                        <Edit className="size-3" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={isBusy}
                        onClick={() => handleDeleteOrArchive(product)}
                        aria-label={`Delete or archive ${product.name}`}
                        className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
