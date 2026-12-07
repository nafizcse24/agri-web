import { CheckCircle2, PackageCheck, ShieldCheck, Truck } from "lucide-react";

const TRUST_PILLARS = [
  {
    icon: CheckCircle2,
    titleBn: "যাচাইকৃত খাঁটি মান",
    titleEn: "Verified Purity",
    descriptionBn:
      "কোনো কৃত্রিম রঙ বা প্রিজারভেটিভ ছাড়াই আঞ্চলিক বিশ্বস্ত উৎস থেকে সংগৃহীত পণ্য।",
  },
  {
    icon: PackageCheck,
    titleBn: "নিরাপদ ফুড-গ্রেড প্যাকিং",
    titleEn: "Tamper-Safe Packing",
    descriptionBn:
      "তেল, মধু ও ঘিয়ের জন্য মজবুত সিল্ড জার ও সুরক্ষিত ডাবল-লেয়ার কার্টন।",
  },
  {
    icon: Truck,
    titleBn: "সারা দেশে কুরিয়ার",
    titleEn: "Nationwide Courier",
    descriptionBn:
      "ঢাকা ও ঢাকার বাইরে ৬৪ জেলায় কুরিয়ারের মাধ্যমে সময়মতো ডেলিভারি।",
  },
  {
    icon: ShieldCheck,
    titleBn: "সহজ ক্যাশ অন ডেলিভারি",
    titleEn: "Cash on Delivery",
    descriptionBn:
      "অর্ডার নিশ্চিত করতে কোনো অগ্রিম ঝামেলা নয়—পণ্য হাতে পেয়ে মূল্য পরিশোধ।",
  },
];

/**
 * Why Choose Shikor value proposition grid on crisp white cards.
 */
export function WhyChooseUsSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
          Why Choose Us
        </p>
        <h2 className="font-bangla text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          কেন শিকড় থেকে অর্ডার করবেন
        </h2>
        <p className="font-bangla text-sm text-muted-foreground">
          মান, স্বচ্ছতা এবং ঝামেলামুক্ত ডেলিভারির প্রতিশ্রুতি।
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.titleEn}
              className="group rounded-2xl border border-border bg-white p-6 shadow-xs transition-all duration-250 ease-out hover:border-primary/45 hover:shadow-md motion-safe:hover:-translate-y-1"
            >
              <div className="flex size-11 items-center justify-center rounded-xl border border-primary/15 bg-secondary text-primary transition-colors duration-250 group-hover:border-harvest-orange/35 group-hover:bg-harvest-orange-soft">
                <Icon className="size-5 text-harvest-orange transition-transform duration-250 motion-safe:group-hover:scale-110" />
              </div>
              <h3 className="font-bangla mt-4 text-lg font-semibold text-foreground">
                {pillar.titleBn}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {pillar.titleEn}
              </p>
              <p className="font-bangla mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {pillar.descriptionBn}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
