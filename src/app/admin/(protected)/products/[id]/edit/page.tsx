import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getAdminCategories,
  getAdminProductById,
} from "@/lib/services/admin";
import { AdminProductForm } from "@/components/admin/admin-product-form";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategories(),
  ]);

  if (!product) {
    notFound();
  }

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
        <h1 className="font-bangla text-2xl font-bold tracking-tight text-foreground">
          Edit: {product.nameBn}
        </h1>
      </div>

      <AdminProductForm
        mode="edit"
        categories={categories}
        initialProduct={product}
      />
    </div>
  );
}
