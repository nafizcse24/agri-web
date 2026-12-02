import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminProducts } from "@/lib/services/admin";
import { getAdminHomepageOffer } from "@/lib/actions/offer";
import { AdminProductsTable } from "@/components/admin/admin-products-table";
import { Button } from "@/components/ui/button";

export default async function AdminProductsPage() {
  const [products, offerRes] = await Promise.all([
    getAdminProducts(),
    getAdminHomepageOffer(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Catalog &amp; Inventory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Product Management
          </h1>
        </div>

        <Button
          variant="orange"
          size="sm"
          render={<Link href="/admin/products/new" />}
        >
          <Plus className="size-4" />
          <span>Add Product</span>
        </Button>
      </div>

      <AdminProductsTable
        products={products}
        heroProductId={offerRes.offer.heroProductId ?? null}
      />
    </div>
  );
}
