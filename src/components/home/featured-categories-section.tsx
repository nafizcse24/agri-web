import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { CategoryCard, type CategoryCardItem } from "@/components/products/category-card";
import { EmptyState } from "@/components/ui/empty-state";

interface FeaturedCategoriesSectionProps {
  categories: CategoryCardItem[];
}

/**
 * Featured categories section using the reusable CategoryCard grid.
 */
export function FeaturedCategoriesSection({
  categories,
}: FeaturedCategoriesSectionProps) {
  return (
    <section
      id="featured-categories"
      className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Featured Categories
          </p>
          <h2 className="font-bangla text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            আঞ্চলিক ও ঐতিহ্যবাহী ক্যাটাগরি
          </h2>
          <p className="font-bangla text-sm text-muted-foreground">
            খাবার, কৃষি পণ্য, অর্গানিক সংগ্রহ ও হস্তশিল্প — আপনার পছন্দের বিভাগ বেছে নিন।
          </p>
        </div>

        <Link
          href="/shop"
          className="group font-bangla inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-harvest-orange"
        >
          <span>সব পণ্য দেখুন</span>
          <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Sprout className="size-6" />}
            title="ক্যাটাগরি শীঘ্রই যুক্ত হচ্ছে · Categories Coming Soon"
            description="অ্যাডমিন প্যানেল থেকে ক্যাটাগরি যোগ করার পর এখানে প্রদর্শিত হবে।"
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </section>
  );
}
