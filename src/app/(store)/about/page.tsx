import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, MapPin, ShieldCheck, Truck } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "আমাদের কথা · About Us",
  description:
    "শিকড় (Shikor) কীভাবে বাংলাদেশের প্রান্তিক কৃষক ও কারিগরদের খাঁটি ঐতিহ্যবাহী পণ্য আপনার ঘরে পৌঁছে দেয় তা জানুন।",
};

const VALUES = [
  {
    icon: Leaf,
    titleBn: "উৎপাদক থেকে সরাসরি সংগ্রহ",
    titleEn: "Direct Producer Sourcing",
    bodyBn:
      "নওগাঁ, রাজশাহী, সুন্দরবন, বগুড়া ও পার্বত্য চট্টগ্রামের বিশ্বস্ত কৃষক, মৌয়াল এবং কুটিরশিল্পীদের কাছ থেকে সরাসরি পণ্য সংগ্রহ করা হয়।",
  },
  {
    icon: ShieldCheck,
    titleBn: "খাঁটি ও ভেজালমুক্ত নিশ্চয়তা",
    titleEn: "Purity & Quality Verification",
    bodyBn:
      "কৃত্রিম রং, ফরমালিন বা ক্ষতিকর প্রিজারভেটিভ ছাড়াই প্রতিটি ব্যাচ মান যাচাই ও স্বাস্থ্যসম্মত প্যাকিংয়ের মাধ্যমে সরবরাহ করা হয়।",
  },
  {
    icon: Truck,
    titleBn: "৬৪ জেলায় ক্যাশ অন ডেলিভারি",
    titleEn: "64-District COD Delivery",
    bodyBn:
      "অগ্রিম পেমেন্টের ঝামেলা ছাড়াই পণ্য হাতে পেয়ে মূল্য পরিশোধের সুবিধা রয়েছে বাংলাদেশের প্রতিটি জেলায়।",
  },
  {
    icon: MapPin,
    titleBn: "বাংলার ঐতিহ্যের সংরক্ষণ",
    titleEn: "Preserving Local Heritage",
    bodyBn:
      "বাংলার হারিয়ে যেতে বসা দেশীয় খাবার, শীতের গুড়, আচার ও হস্তশিল্পকে আধুনিক শহুরে পরিবারের কাছে সহজলভ্য করাই আমাদের লক্ষ্য।",
  },
];

export default function AboutPage() {
  return (
    <PolicyPageShell
      titleBn="আমাদের কথা"
      titleEn="About Shikor (শিকড়)"
      subtitle="বাংলার মাটির স্বাদ, কৃষকের ঘাম আর প্রজন্ম থেকে প্রজন্মে বয়ে চলা গ্রামীণ ঐতিহ্যের বিশ্বস্ত ডিজিটাল ঠিকানা।"
      breadcrumbLabel="About Us"
    >
      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-bangla text-xl font-bold text-foreground">
          শিকড়ের গল্প · Our Story
        </h2>
        <div className="font-bangla mt-4 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base">
          <p>
            বাংলাদেশের প্রতিটি অঞ্চলের নিজস্ব স্বাদ ও ঐতিহ্য রয়েছে — সুন্দরবনের
            খাঁটি মধু, রাজশাহীর আম ও পাটালি গুড়, বগুড়ার মসলা, সিলেটের চা-পাতা
            কিংবা গ্রামীণ কারিগরদের তৈরি বাঁশ-বেত ও নকশী শিল্প। কিন্তু সঠিক সরবরাহ
            ব্যবস্থা না থাকায় শহরের পরিবারগুলো প্রায়ই আসল পণ্যের বদলে ভেজাল বা
            পুরনো পণ্যের মুখোমুখি হয়।
          </p>
          <p>
            <strong className="text-foreground">শিকড় (Shikor)</strong> সেই ব্যবধান
            দূর করার লক্ষ্যে কাজ করে। আমরা সরাসরি উৎস-অঞ্চলের বিশ্বস্ত উৎপাদকদের
            সাথে কাজ করি, পরিচ্ছন্নভাবে প্যাকেজিং করি এবং সহজ ক্যাশ অন ডেলিভারি
            ব্যবস্থায় দেশের সব প্রান্তে পৌঁছে দিই।
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {VALUES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.titleEn}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <h3 className="font-bangla text-base font-bold text-foreground">
                {item.titleBn}
              </h3>
              <p className="text-xs font-medium text-muted-foreground">
                {item.titleEn}
              </p>
              <p className="font-bangla mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {item.bodyBn}
              </p>
            </article>
          );
        })}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            বাংলার আসল স্বাদ ঘুরে দেখুন
          </h2>
          <p className="font-bangla mt-1 text-sm text-muted-foreground">
            সব ক্যাটাগরির খাঁটি পণ্য দেখতে আমাদের শপে ভিজিট করুন।
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            render={<Link href="/shop" />}
            className="bg-harvest-orange text-white hover:bg-harvest-orange-hover"
          >
            সব পণ্য দেখুন · Browse Shop
          </Button>
          <Button render={<Link href="/contact" />} variant="outline">
            যোগাযোগ করুন · Contact
          </Button>
        </div>
      </section>
    </PolicyPageShell>
  );
}
