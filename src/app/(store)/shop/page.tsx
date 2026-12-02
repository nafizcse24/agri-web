import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CatalogListingSkeleton,
  CatalogListingView,
} from "@/components/catalog/catalog-listing-view";
import type { RawSearchParams } from "@/lib/utils/catalog-params";

export const metadata: Metadata = {
  title: "সব পণ্য · Shop All Products",
  description:
    "Browse authentic Bangladeshi traditional foods, agricultural produce, organic harvests, homemade items, and regional handicrafts at Shikor.",
};

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;

  return (
    <CatalogListingView
      basePath="/shop"
      eyebrow="Shikor Catalog · শিকড় সংগ্রহ"
      titleBn="সব পণ্য"
      descriptionBn="দেশের বিভিন্ন অঞ্চলের খাঁটি খাবার, কৃষি পণ্য, অর্গানিক সংগ্রহ, ঘরোয়া আচার ও গ্রামীণ হস্তশিল্প দেখুন।"
      rawSearchParams={resolved}
      showCategoryFilter
    />
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}
