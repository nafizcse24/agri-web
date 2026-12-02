import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  CatalogServiceError,
  getCategoryBySlug,
} from "@/lib/services/catalog";
import {
  CatalogListingSkeleton,
  CatalogListingView,
} from "@/components/catalog/catalog-listing-view";
import { ErrorState } from "@/components/ui/error-state";
import type { RawSearchParams } from "@/lib/utils/catalog-params";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const category = await getCategoryBySlug(slug);

    if (!category) {
      return {
        title: "Category Not Found",
      };
    }

    const title = `${category.nameBn} · ${category.name}`;

    return {
      title,
      description: category.description,
      openGraph: {
        title,
        description: category.description,
        type: "website",
        url: `/category/${category.slug}`,
        images: category.imageUrl
          ? [{ url: category.imageUrl, alt: title }]
          : undefined,
      },
    };
  } catch {
    return {
      title: "Category",
    };
  }
}

async function CategoryContent({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  let category: Awaited<ReturnType<typeof getCategoryBySlug>> = null;

  try {
    category = await getCategoryBySlug(slug);
  } catch (error) {
    const message =
      error instanceof CatalogServiceError
        ? error.message
        : "Unable to connect to Supabase right now.";
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="ক্যাটাগরি লোড করা যায়নি · Category Unavailable"
          description={message}
        />
      </div>
    );
  }

  if (!category) {
    notFound();
  }

  return (
    <CatalogListingView
      basePath={`/category/${category.slug}`}
      eyebrow={`Category · ${category.name}`}
      titleBn={category.nameBn}
      descriptionBn={category.description}
      rawSearchParams={resolvedSearch}
      fixedCategory={category}
      showCategoryFilter={false}
    />
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense fallback={<CatalogListingSkeleton />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
