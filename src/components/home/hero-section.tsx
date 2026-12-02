import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Bright White & Dark Green hero section with Harvest Orange primary CTA
 * and botanical harvest centerpiece.
 */
export function HeroSection() {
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
              যশোরের খেজুর গুড়, সুন্দরবনের খাঁটি মধু, ঘানি ভাঙা সরিষার তেল আর
              গ্রামীণ কারুশিল্প—সবকিছু যাচাইকৃত উৎস থেকে নিরাপদ প্যাকেজিংয়ে
              পৌঁছে যাবে দেশের যেকোনো প্রান্তে।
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
              <ArrowRight className="size-4" />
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
                  Satkhira · Jashore · Dinajpur · Sylhet
                </p>
              </div>
              <Badge variant="destructive" className="tabular-nums">
                100% Authentic
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
