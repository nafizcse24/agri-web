import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "রিটার্ন ও রিফান্ড নীতিমালা · Return & Refund Policy",
  description:
    "শিকড় (Shikor) থেকে কেনা ক্ষতিগ্রস্ত, ভুল বা ত্রুটিপূর্ণ পণ্যের রিটার্ন, এক্সচেঞ্জ ও রিফান্ড নিয়মাবলি।",
};

export default function ReturnPolicyPage() {
  return (
    <PolicyPageShell
      titleBn="রিটার্ন ও রিফান্ড নীতিমালা"
      titleEn="Return, Replacement & Refund Policy"
      subtitle="আমরা প্রতিটি পণ্যের মান যাচাই করে পাঠাই। তবুও অনাকাঙ্ক্ষিত কোনো সমস্যা হলে সহজ সমাধানের প্রতিশ্রুতি দিচ্ছি।"
      breadcrumbLabel="Return & Refund Policy"
    >
      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-foreground">
          <CheckCircle2 className="size-5 text-primary" />
          কখন রিটার্ন বা রিপ্লেসমেন্ট প্রযোজ্য হবে?
        </h2>
        <ul className="font-bangla mt-4 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>অর্ডারকৃত পণ্যের পরিবর্তে ভুল পণ্য বা ভুল পরিমাণ (ওজন/সাইজ) পৌঁছালে।</li>
          <li>পরিবহনের সময় বোতল/বয়াম ভেঙে গেলে বা প্যাকেট ছিদ্র হয়ে পণ্য নষ্ট হলে।</li>
          <li>পণ্য মেয়াদোত্তীর্ণ বা ব্যবহার অনুপযোগী অবস্থায় পাওয়া গেলে।</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-foreground">
          <RefreshCw className="size-5 text-harvest-orange" />
          রিটার্ন ও সমাধানের প্রক্রিয়া
        </h2>
        <ol className="font-bangla mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>
            ডেলিভারি গ্রহণের <strong className="text-foreground">২৪ ঘণ্টার মধ্যে</strong>{" "}
            আপনার অর্ডার নম্বর (`SHK-...`) এবং পণ্যের স্পষ্ট ছবি/ভিডিও সহ আমাদের
            যোগাযোগ পেজ বা হোয়াটসঅ্যাপে জানান।
          </li>
          <li>
            প্রয়োজনে ডেলিভারি ম্যানের উপস্থিতিতেই প্যাকেট খুলে যাচাই করার অনুরোধ করা
            হয়।
          </li>
          <li>
            অভিযোগ যাচাই শেষে কোনো অতিরিক্ত ডেলিভারি চার্জ ছাড়াই নতুন পণ্য পাঠানো হবে
            অথবা ৩–৫ কর্মদিবসের মধ্যে বিকাশ/নগদ/ব্যাংক ট্রান্সফারে মূল্য ফেরত দেওয়া
            হবে।
          </li>
        </ol>
      </section>

      <section className="rounded-2xl border border-amber-500/30 bg-amber-50/70 p-6 shadow-xs dark:bg-amber-950/20">
        <h2 className="font-bangla flex items-center gap-2 text-base font-bold text-foreground">
          <AlertTriangle className="size-4 text-harvest-orange" />
          পচনশীল ও খোলা পণ্যের ক্ষেত্রে বিশেষ শর্ত
        </h2>
        <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
          স্বাস্থ্যবিধি ও খাদ্য নিরাপত্তা বজায় রাখতে, সঠিক অবস্থায় ডেলিভারি হওয়ার পর
          সিল খোলা হয়েছে বা আংশিক ব্যবহার করা হয়েছে এমন খাদ্যপণ্য ব্যক্তিগত
          পছন্দ-অপছন্দের কারণে ফেরত নেওয়া হয় না।
        </p>
        <div className="mt-4">
          <Button render={<Link href="/contact" />} variant="outline" size="sm">
            রিটার্ন সহায়তার জন্য যোগাযোগ করুন
          </Button>
        </div>
      </section>
    </PolicyPageShell>
  );
}
