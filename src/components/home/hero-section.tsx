import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Crown,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductCardItem } from "@/components/products/product-card";
import { formatBDT } from "@/lib/utils/currency";

interface HeroSectionProps {
  heroProduct?: ProductCardItem | null;
}

/**
 * Bright White & Dark Green hero section with Harvest Orange primary CTA
 * and dynamic "Most Featured" Hero Spotlight card (falling back to botanical harvest art).
 */
export function HeroSection({ heroProduct = null }: HeroSectionProps) {
  const hasDiscount =
    heroProduct &&
    typeof heroProduct.discountPricePoisha === "number" &&
    heroProduct.discountPricePoisha < heroProduct.regularPricePoisha;

  const activePrice = heroProduct
    ? hasDiscount
      ? heroProduct.discountPricePoisha!
      : heroProduct.regularPricePoisha
    : 0;

  const discountPercent =
    heroProduct && hasDiscount
      ? Math.round(
          ((heroProduct.regularPricePoisha - heroProduct.discountPricePoisha!) /
            heroProduct.regularPricePoisha) *
            100,
        )
      : 0;

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-white via-[#F6F9F6] to-[#EDF3EE]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="space-y-6 lg:col-span-6">
          <Badge variant="orange" className="gap-1.5 px-3 py-1 text-xs">
            <Sparkles className="size-3.5 text-harvest-orange" />
            <span className="font-bangla">সরাসরি উৎপাদক থেকে</span>
            <span className="text-harvest-orange-hover/80">· Direct Origin</span>
          </Badge>

          <div className="space-y-3">
            <h1 className="font-bangla text-4xl font-bold leading-[1.18] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
              বাংলার ঐতিহ্য,{" "}
              <span className="text-primary">আপনার ঘরে</span>
            </h1>
            <p className="text-base font-semibold tracking-wide text-harvest-orange sm:text-lg">
              Discover Local Treasures Across Bangladesh
            </p>
            <p className="font-bangla max-w-xl text-base leading-relaxed text-muted-foreground">
              কুষ্টিয়ার GI তিলের খাজা, শনপাপড়ি, ঐতিহ্যবাহী গামছা, নকশি কাঁথা ও
              খাঁটি কৃষি পণ্য—সবকিছু যাচাইকৃত উৎস থেকে নিরাপদ প্যাকেজিংয়ে পৌঁছে
              যাবে দেশের যেকোনো প্রান্তে।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="orange"
              size="lg"
              render={<Link href="/shop" />}
              className="font-bangla text-base"
            >
              <span>এখনই কিনুন · Shop Now</span>
              <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover/button:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              render={<Link href="#featured-categories" />}
              className="font-bangla border-primary/25 text-primary hover:bg-primary hover:text-white"
            >
              ক্যাটাগরি দেখুন
            </Button>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs sm:max-w-lg">
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-primary">
                <MapPin className="size-3.5 shrink-0 text-harvest-orange" />
                <span className="font-semibold">64 Districts</span>
              </dt>
              <dd className="font-bangla text-muted-foreground">
                সারা দেশে ডেলিভারি
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-primary">
                <ShieldCheck className="size-3.5 shrink-0 text-harvest-orange" />
                <span className="font-semibold">COD Ready</span>
              </dt>
              <dd className="font-bangla text-muted-foreground">
                হাতে পেয়ে পেমেন্ট
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-primary">
                <Truck className="size-3.5 shrink-0 text-harvest-orange" />
                <span className="font-semibold">Curated Lots</span>
              </dt>
              <dd className="font-bangla text-muted-foreground">
                ট্রেস করা উৎস
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          {heroProduct ? (
            <Link
              href={`/products/${heroProduct.slug}`}
              className="group block overflow-hidden rounded-3xl border border-border bg-white p-3 shadow-lg transition-all duration-300 ease-out hover:border-primary/40 hover:shadow-xl motion-safe:hover:-translate-y-1 sm:p-4"
            >
              <div className="relative aspect-[640/520] w-full overflow-hidden rounded-2xl bg-secondary">
                {heroProduct.imageUrl ? (
                  <Image
                    src={heroProduct.imageUrl}
                    alt={heroProduct.imageAlt ?? heroProduct.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/70">
                    <Package className="size-12" />
                    <span className="font-bangla text-xs">
                      {heroProduct.nameBn}
                    </span>
                  </div>
                )}

                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <Badge variant="orange" className="gap-1.5 shadow-sm">
                    <Crown className="size-3" />
                    <span>Most Featured</span>
                  </Badge>
                </div>

                {hasDiscount && discountPercent > 0 ? (
                  <Badge
                    variant="destructive"
                    className="absolute top-3 right-3 tabular-nums shadow-sm"
                  >
                    -{discountPercent}% OFF
                  </Badge>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-forest-bg px-4 py-3 text-xs text-white">
                <div className="min-w-0 flex-1">
                  <p className="font-bangla truncate text-sm font-semibold text-white">
                    {heroProduct.nameBn}
                  </p>
                  <p className="truncate text-white/75">
                    {heroProduct.name}
                    {heroProduct.originLocation
                      ? ` · ${heroProduct.originLocation}`
                      : ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="text-right tabular-nums">
                    <p className="text-sm font-bold text-[#FB923C]">
                      {formatBDT(activePrice)}
                    </p>
                    {hasDiscount ? (
                      <p className="text-[11px] text-white/60 line-through">
                        {formatBDT(heroProduct.regularPricePoisha)}
                      </p>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-harvest-orange px-3 py-1.5 font-semibold text-white transition-colors group-hover:bg-harvest-orange-hover">
                    <span>View</span>
                    <ArrowRight className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="relative overflow-hidden rounded-3xl border border-border bg-white p-3 shadow-lg sm:p-4">
              <div className="relative aspect-[640/520] w-full overflow-hidden rounded-2xl bg-secondary">
                <Image
                  src="/images/brand/hero-harvest.svg"
                  alt="Shikor traditional food and agricultural harvest botanical illustration"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/15 bg-forest-bg px-4 py-3 text-xs text-white">
                <div>
                  <p className="font-bangla font-semibold text-white">
                    মৌসুমি খাঁটি সংগ্রহ · Seasonal Harvest
                  </p>
                  <p className="text-white/75">
                    Kushtia · Jashore · Satkhira · Dinajpur
                  </p>
                </div>
                <Badge variant="destructive" className="tabular-nums">
                  100% Authentic
                </Badge>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
