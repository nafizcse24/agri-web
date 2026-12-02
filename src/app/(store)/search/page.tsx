import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CatalogListingSkeleton,
  CatalogListingView,
} from "@/components/catalog/catalog-listing-view";
import type { RawSearchParams } from "@/lib/utils/catalog-params";

export const metadata: Metadata = {
  title: "পণ্য খুঁজুন · Search Products",
  description:
    "Search traditional food, organic honey, mustard oil, rice, and regional crafts across Shikor.",
};

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const resolved = await searchParams;

  return (
    <CatalogListingView
      basePath="/search"
      eyebrow="Search · পণ্য অনুসন্ধান"
      titleBn="পণ্য খুঁজুন"
      descriptionBn="পণ্যের নাম, জেলার নাম (যেমন: যশোর, সুন্দরবন, সিলেট) বা ক্যাটাগরি দিয়ে খুঁজুন।"
      rawSearchParams={resolved}
      showCategoryFilter
    />
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  );
}
