import { Suspense } from "react";
import { connection } from "next/server";
import {
  CatalogServiceError,
  getCatalogProductCardById,
  getHomepageCatalogData,
} from "@/lib/services/catalog";
import { getPublicStoreSettings } from "@/lib/services/store-settings";
import { HeroSection } from "@/components/home/hero-section";
import { FeaturedCategoriesSection } from "@/components/home/featured-categories-section";
import { ProductShowcaseSection } from "@/components/home/product-showcase-section";
import { PromotionalBanner } from "@/components/home/promotional-banner";
import { BrandStorySection } from "@/components/home/brand-story-section";
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { ErrorState } from "@/components/ui/error-state";
import { CategoryCardSkeleton } from "@/components/products/category-card-skeleton";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";

async function HomepageDynamicCatalog() {
  await connection();

  let catalogData: Awaited<ReturnType<typeof getHomepageCatalogData>> | null =
    null;
  let errorMessage: string | null = null;
  const storeSettings = await getPublicStoreSettings();

  try {
    catalogData = await getHomepageCatalogData();
  } catch (error) {
    errorMessage =
      error instanceof CatalogServiceError
        ? error.message
        : "Unable to connect to the catalog database right now.";
  }

  if (errorMessage || !catalogData) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState
          title="ডাটাবেস সংযোগ অপেক্ষমান · Catalog Pending Setup"
          description={
            errorMessage ??
            "Unable to connect to the catalog database right now."
          }
        />
      </section>
    );
  }

  const { featuredCategories, bestSellingProducts, newArrivalProducts } =
    catalogData;

  return (
    <>
      <FeaturedCategoriesSection categories={featuredCategories} />

      <ProductShowcaseSection
        id="best-sellers"
        eyebrow="Best Sellers"
        titleBn="সর্বাধিক বিক্রিত পণ্য"
        subtitleBn="গ্রাহকদের সবচেয়ে পছন্দের খাঁটি আঞ্চলিক সংগ্রহ।"
        viewAllHref="/shop?sort=featured"
        viewAllLabelBn="সব জনপ্রিয় পণ্য দেখুন"
        products={bestSellingProducts}
      />

      <PromotionalBanner offer={storeSettings.homepageOffer} />

      <ProductShowcaseSection
        id="new-arrivals"
        eyebrow="New Arrivals"
        titleBn="নতুন যুক্ত সংগ্রহ"
        subtitleBn="এই সপ্তাহে সরাসরি গ্রাম ও কারিগরদের কাছ থেকে আনা তাজা পণ্য।"
        viewAllHref="/shop?sort=newest"
        viewAllLabelBn="সব নতুন পণ্য দেখুন"
        products={newArrivalProducts}
      />
    </>
  );
}

function HomepageCatalogSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <CategoryCardSkeleton key={idx} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

async function HomepageHeroSpotlight() {
  const settings = await getPublicStoreSettings();
  const heroProduct = await getCatalogProductCardById(
    settings.homepageOffer.heroProductId,
  ).catch(() => null);

  return <HeroSection heroProduct={heroProduct} />;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroSection />}>
        <HomepageHeroSpotlight />
      </Suspense>

      <Suspense fallback={<HomepageCatalogSkeleton />}>
        <HomepageDynamicCatalog />
      </Suspense>

      <BrandStorySection />

      <WhyChooseUsSection />

      <NewsletterSection />
    </>
  );
}
