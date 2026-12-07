import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Brand and local-producer story section on soft sage-white background.
 */
export function BrandStorySection() {
  return (
    <section
      id="our-story"
      className="border-y border-border bg-secondary/60"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        <div className="lg:col-span-5">
          <div className="group overflow-hidden rounded-3xl border border-border bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-md">
            <div className="relative aspect-[560/440] w-full overflow-hidden rounded-2xl bg-secondary">
              <Image
                src="/images/brand/story-heritage.svg"
                alt="Rural Bengal agricultural harvest and artisan basket illustration"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            <Sprout className="size-4 text-primary" />
            <span>Our Roots · আমাদের শিকড়ের গল্প</span>
          </p>
          <h2 className="font-bangla text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            বাংলার মাটির স্বাদ ও গ্রামীণ কারুশিল্পকে শহুরে জীবনের সাথে যুক্ত করার প্রয়াস
          </h2>
          <p className="font-bangla text-sm leading-relaxed text-muted-foreground sm:text-base">
            দেশের প্রতিটি জেলার নিজস্ব ঐতিহ্য রয়েছে—যশোরের খেজুর গুড়, সিরাজগঞ্জের
            গাওয়া ঘি, দিনাজপুরের সুগন্ধি চাল কিংবা জামালপুরের নকশিকাঁথা।{" "}
            <strong className="font-semibold text-primary">শিকড় (Shikor)</strong>{" "}
            সরাসরি স্থানীয় কৃষক, মৌয়াল ও কারিগরদের কাছ থেকে ছোট ব্যাচে পণ্য সংগ্রহ করে
            যত্নসহকারে আপনার কাছে পৌঁছে দেয়।
          </p>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-white p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm motion-safe:hover:-translate-y-0.5">
              <p className="font-bangla text-sm font-semibold text-primary">
                ট্রেসযোগ্য আঞ্চলিক উৎস
              </p>
              <p className="font-bangla mt-1 text-xs leading-relaxed text-muted-foreground">
                প্রতিটি পণ্যে উৎপাদনের এলাকা, সংরক্ষণ নির্দেশনা ও মেয়াদ স্পষ্টভাবে
                উল্লেখ থাকে।
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm motion-safe:hover:-translate-y-0.5">
              <p className="font-bangla text-sm font-semibold text-primary">
                ন্যায্য মূল্য ও মান যাচাই
              </p>
              <p className="font-bangla mt-1 text-xs leading-relaxed text-muted-foreground">
                অপ্রয়োজনীয় মধ্যস্বত্বভোগী কমিয়ে প্রান্তিক উৎপাদকদের পাশে থাকার চেষ্টা।
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="default"
              size="lg"
              render={<Link href="/about" />}
              className="font-bangla"
            >
              <span>আমাদের সম্পর্কে আরও জানুন · About Shikor</span>
              <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover/button:translate-x-1" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
