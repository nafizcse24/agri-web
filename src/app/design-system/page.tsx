import Link from "next/link";
import { ArrowLeft, CheckCircle2, Palette, Sparkles, Type } from "lucide-react";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryCard } from "@/components/products/category-card";
import { CategoryCardSkeleton } from "@/components/products/category-card-skeleton";
import { ProductCardSkeleton } from "@/components/products/product-card-skeleton";
import { SHOWCASE_CATEGORIES } from "@/lib/mock/design-system";
import { ShowcaseInteractive } from "@/components/design-system/showcase-interactive";

const COLOR_TOKENS = [
  { name: "Main Canvas (White)", token: "--background", hex: "#FAFAF7" },
  { name: "Card Surface", token: "--card", hex: "#FFFFFF" },
  { name: "Soft Sage Tint", token: "--secondary", hex: "#EEF3EF" },
  { name: "Dark Green Primary", token: "--primary", hex: "#14452F" },
  { name: "Deep Forest Anchor", token: "--color-forest-bg", hex: "#0F3423" },
  { name: "Harvest Orange CTA", token: "--color-harvest-orange", hex: "#EA580C" },
  { name: "Heritage Red Alert", token: "--color-heritage-red", hex: "#C81E1E" },
  { name: "Deep Green Ink", token: "--foreground", hex: "#112219" },
];

export default function DesignSystemShowcasePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AnnouncementBar />
      <SiteHeader cartCount={2} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* Intro Banner */}
        <section className="rounded-2xl border border-border bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Badge variant="orange">
              <Sparkles className="size-3" />
              Design System Showcase
            </Badge>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-harvest-orange hover:underline"
            >
              <ArrowLeft className="size-3.5" />
              Back to Homepage
            </Link>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Shikor (<span className="font-bangla text-primary">শিকড়</span>) Design System
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            <span className="font-bangla font-semibold text-foreground">
              বাংলার ঐতিহ্য, আপনার ঘরে
            </span>{" "}
            — White + Dark Green + Harvest Orange + Heritage Red visual system
            paired with Hind Siliguri (Bangla) and Inter (English &amp; numbers).
          </p>
        </section>

        {/* Color Tokens */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <Palette className="size-5 text-harvest-orange" />
            <h2 className="text-xl font-semibold text-foreground">
              White + Dark Green + Orange + Red Palette
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {COLOR_TOKENS.map((swatch) => (
              <div
                key={swatch.name}
                className="overflow-hidden rounded-xl border border-border bg-white shadow-xs"
              >
                <div
                  className="h-16 w-full border-b border-border"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="space-y-0.5 p-2.5">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {swatch.name}
                  </p>
                  <p className="font-mono text-[11px] text-primary">
                    {swatch.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <Type className="size-5 text-primary" />
            <h2 className="text-xl font-semibold text-foreground">
              Bilingual Typography Scale
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <Badge variant="sage">Bangla — Hind Siliguri</Badge>
              <h3 className="font-bangla text-2xl font-bold text-foreground sm:text-3xl">
                বাংলার ঐতিহ্য, আপনার ঘরে
              </h3>
              <p className="font-bangla text-sm leading-relaxed text-muted-foreground">
                সুন্দরবনের খাঁটি মধু, যশোরের খেজুরের গুড়, দিনাজপুরের সুগন্ধি চাল এবং গ্রামীণ কারুশিল্প সরাসরি আপনার ঠিকানায় পৌঁছে দিতে শিকড় প্রতিশ্রুতিবদ্ধ।
              </p>
            </div>
            <div className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <Badge variant="orange">English — Inter</Badge>
              <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Discover Local Treasures
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Used for UI buttons, tabular BDT pricing (
                <span className="tabular-nums font-bold text-primary">
                  ৳820
                </span>
                ), stock counters, order numbers (
                <span className="font-mono text-foreground">SHK-2026-0042</span>
                ), and dashboard metrics.
              </p>
            </div>
          </div>
        </section>

        {/* Buttons & Badges */}
        <section className="space-y-5">
          <h2 className="text-xl font-semibold text-foreground">
            Buttons &amp; Badges
          </h2>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Button Variants &amp; Sizes
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="orange">Orange CTA</Button>
                <Button variant="default">Dark Green Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Red Alert</Button>
                <Button variant="link">Link Action</Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button variant="orange" size="lg">
                  Large CTA
                </Button>
                <Button variant="default" size="default">
                  Default
                </Button>
                <Button variant="outline" size="sm">
                  Small
                </Button>
                <Button variant="secondary" size="xs">
                  Extra Small
                </Button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Status &amp; Provenance Badges
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="default">Dark Green</Badge>
                <Badge variant="orange">Featured Orange</Badge>
                <Badge variant="destructive">-15% Discount</Badge>
                <Badge variant="success">
                  <CheckCircle2 className="size-3" />
                  In Stock
                </Badge>
                <Badge variant="warning">Low Stock (4 left)</Badge>
                <Badge variant="sage">Origin: Satkhira</Badge>
                <Badge variant="outline">Cash on Delivery</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Category Cards */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-foreground">
              Category Cards
            </h2>
            <p className="text-sm text-muted-foreground">
              Responsive 1 / 2 / 4 column grid for homepage and category navigation.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SHOWCASE_CATEGORIES.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>

        {/* Interactive Forms, Modals, Dropdowns, ErrorState & Product Cards */}
        <ShowcaseInteractive />

        {/* Loading Skeletons & Empty State */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-foreground">
              Loading Skeletons &amp; Empty State
            </h2>
            <p className="text-sm text-muted-foreground">
              Reusable placeholder states while fetching catalog or order data.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <CategoryCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <EmptyState
              title="No products found"
              description="Try adjusting your category filter or search query to discover more local items."
              action={
                <Button variant="orange" size="sm">
                  Reset Filters
                </Button>
              }
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
