import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, ChevronRight, MapPin, XCircle } from "lucide-react";
import {
  CatalogServiceError,
  getProductBySlug,
  getRelatedProducts,
  toProductCardItem,
} from "@/lib/services/catalog";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductPurchaseBox } from "@/components/products/product-purchase-box";
import { ProductSpecsCard } from "@/components/products/product-specs-card";
import { RelatedProductsSection } from "@/components/products/related-products-section";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const product = await getProductBySlug(slug);

    if (!product) {
      return {
        title: "Product Not Found",
      };
    }

    const primaryImage = [...product.images].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    )[0]?.imageUrl;

    const title = `${product.nameBn} · ${product.name}`;

    return {
      title,
      description: product.shortDescription,
      openGraph: {
        title,
        description: product.shortDescription,
        type: "website",
        url: `/products/${product.slug}`,
        images: primaryImage
          ? [{ url: primaryImage, alt: `${product.nameBn} (${product.name})` }]
          : undefined,
      },
      twitter: {
        card: primaryImage ? "summary_large_image" : "summary",
        title,
        description: product.shortDescription,
        images: primaryImage ? [primaryImage] : undefined,
      },
    };
  } catch {
    return {
      title: "Product Details",
    };
  }
}

async function ProductDetailContent({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  let product: Awaited<ReturnType<typeof getProductBySlug>> = null;
  let related: Awaited<ReturnType<typeof getRelatedProducts>> = [];

  try {
    product = await getProductBySlug(slug);
    if (product) {
      related = await getRelatedProducts(product.id, product.categoryId, 4);
    }
  } catch (error) {
    const message =
      error instanceof CatalogServiceError
        ? error.message
        : "Unable to load product from Supabase right now.";
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="পণ্য লোড করা যায়নি · Product Unavailable"
          description={message}
        />
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const relatedCardItems = related.map(toProductCardItem);

  const hasDiscount =
    typeof product.discountPricePoisha === "number" &&
    product.discountPricePoisha < product.regularPricePoisha;

  const activePrice = hasDiscount
    ? product.discountPricePoisha!
    : product.regularPricePoisha;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.regularPricePoisha - product.discountPricePoisha!) /
          product.regularPricePoisha) *
          100,
      )
    : 0;

  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="font-bangla hover:text-foreground">
          হোম
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/shop" className="font-bangla hover:text-foreground">
          সব পণ্য
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href={`/category/${product.categorySlug}`}
          className="font-bangla hover:text-foreground"
        >
          {product.categoryNameBn}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-bangla truncate font-medium text-primary">
          {product.nameBn}
        </span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery
            productName={product.name}
            images={product.images}
            discountPercent={discountPercent}
            stockQuantity={product.stockQuantity}
          />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/category/${product.categorySlug}`}>
                <Badge variant="sage" className="font-bangla">
                  {product.categoryNameBn} · {product.categoryName}
                </Badge>
              </Link>
              <Badge variant="outline" className="gap-1">
                <MapPin className="size-3 text-harvest-orange" />
                <span>{product.originLocation}</span>
              </Badge>
            </div>

            <h1 className="font-bangla text-3xl font-bold leading-snug tracking-tight text-foreground sm:text-4xl">
              {product.nameBn}
            </h1>
            <p className="text-base font-medium text-muted-foreground">
              {product.name}
            </p>
          </div>

          {/* Price & Stock */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div className="space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="tabular-nums text-3xl font-bold text-primary">
                  {formatBDT(activePrice)}
                </span>
                {hasDiscount ? (
                  <span className="tabular-nums text-base text-muted-foreground line-through">
                    {formatBDT(product.regularPricePoisha)}
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">
                {product.weightOrSize} · per {product.unitLabel} · SKU:{" "}
                <span className="font-mono">{product.sku}</span>
              </p>
            </div>

            <div>
              {isOutOfStock ? (
                <Badge variant="destructive" className="font-bangla gap-1.5 px-3 py-1">
                  <XCircle className="size-3.5" />
                  <span>স্টক শেষ (Out of Stock)</span>
                </Badge>
              ) : (
                <Badge variant="success" className="font-bangla gap-1.5 px-3 py-1 tabular-nums">
                  <CheckCircle2 className="size-3.5" />
                  <span>স্টকে আছে ({product.stockQuantity} টি)</span>
                </Badge>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <p className="font-bangla text-sm font-medium text-primary">
              {product.shortDescription}
            </p>
            <p className="font-bangla text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.description}
            </p>
          </div>

          {/* Quantity Selector & Add to Cart */}
          <ProductPurchaseBox
            productId={product.id}
            slug={product.slug}
            productNameBn={product.nameBn}
            productName={product.name}
            imageUrl={product.images[0]?.imageUrl ?? null}
            weightOrSize={product.weightOrSize}
            regularPricePoisha={product.regularPricePoisha}
            unitPricePoisha={activePrice}
            unitLabel={product.unitLabel}
            stockQuantity={product.stockQuantity}
          />

          {/* Origin, Ingredients, Shelf-Life, Expiry, Storage */}
          <ProductSpecsCard product={product} />
        </div>
      </div>

      {/* Related Products */}
      <RelatedProductsSection
        products={relatedCardItems}
        categorySlug={product.categorySlug}
      />
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="aspect-[4/3] animate-pulse rounded-3xl bg-muted lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <div className="h-6 w-36 animate-pulse rounded bg-muted" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-muted" />
          <div className="h-44 w-full animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

export default function ProductDetailPage(props: ProductDetailPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent {...props} />
    </Suspense>
  );
}
