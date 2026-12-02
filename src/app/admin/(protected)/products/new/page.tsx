import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAdminCategories } from "@/lib/services/admin";
import { AdminProductForm } from "@/components/admin/admin-product-form";

export default async function AdminNewProductPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-5">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-harvest-orange"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Products</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Add New Product
        </h1>
      </div>

      <AdminProductForm mode="create" categories={categories} />
    </div>
  );
}
