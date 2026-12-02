import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Dark Green high-contrast promotional banner with Red/Orange accents.
 */
export function PromotionalBanner() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-forest-bg via-forest-surface to-[#1C573C] p-7 text-white shadow-md sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <Badge variant="destructive" className="gap-1.5">
              <Sparkles className="size-3.5" />
              <span className="font-bangla">মৌসুমি বিশেষ সংগ্রহ · Seasonal Offer</span>
            </Badge>
            <h2 className="font-bangla text-2xl font-bold leading-snug text-white sm:text-3xl">
              শীতকালীন খেজুরের গুড় ও সুন্দরবনের মধুতে{" "}
              <span className="tabular-nums text-[#FB923C]">১৪%</span> পর্যন্ত সাশ্রয়
            </h2>
            <p className="font-bangla text-sm leading-relaxed text-white/80 sm:text-base">
              উৎপাদন মৌসুমের তাজা চালান সরাসরি যশোর ও সাতক্ষীরা থেকে সংগৃহীত। সারা দেশে
              নিরাপদ কুরিয়ার বক্সে ডেলিভারি।
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Button
              variant="orange"
              size="lg"
              render={<Link href="/shop" />}
              className="font-bangla"
            >
              <span>সংগ্রহ দেখুন · Explore Offers</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
