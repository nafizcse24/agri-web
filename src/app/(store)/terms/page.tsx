import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";

export const metadata: Metadata = {
  title: "শর্তাবলি · Terms & Conditions",
  description:
    "শিকড় (Shikor) অনলাইন স্টোর ব্যবহার, অর্ডার, মূল্য নির্ধারণ এবং ডেলিভারি সংক্রান্ত শর্তাবলি।",
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      titleBn="ব্যবহারের শর্তাবলি"
      titleEn="Terms & Conditions"
      subtitle="Shikor (শিকড়) ওয়েবসাইট থেকে অর্ডার করার মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মতি প্রদান করছেন।"
      breadcrumbLabel="Terms & Conditions"
    >
      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8 space-y-5">
        <div>
          <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-foreground">
            <FileText className="size-4 text-primary" />
            ১. পণ্যের বিবরণ ও মূল্য
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            সকল প্রদর্শিত মূল্য বাংলাদেশী টাকায় (৳ BDT)। প্রাকৃতিক ও মৌসুমি কৃষি
            পণ্যের (যেমন মধু, গুড় বা আম) রং বা ঘনত্বে মৌসুম ভেদে সামান্য স্বাভাবিক
            তারতম্য থাকতে পারে।
          </p>
        </div>

        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            ২. অর্ডার গ্রহণ ও বাতিলকরণ
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            ভুল মোবাইল নম্বর, অসম্পূর্ণ ঠিকানা বা স্টক শেষ হয়ে গেলে শিকড় অর্ডারটি
            বাতিল বা সংশোধন করার অধিকার সংরক্ষণ করে। কুরিয়ারে হস্তান্তরের পূর্বে
            গ্রাহকও সাপোর্টে যোগাযোগ করে অর্ডার বাতিল করতে পারবেন।
          </p>
        </div>

        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            ৩. কুপন ও ছাড়ের নিয়ম
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            প্রতিটি প্রোমো কুপনে ন্যূনতম অর্ডার মূল্য, মেয়াদ এবং ব্যবহার সীমা
            থাকতে পারে। প্রতি অর্ডারে একটি করে বৈধ কুপন ব্যবহার করা যাবে।
          </p>
        </div>

        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            ৪. আইনি এখতিয়ার
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            এই শর্তাবলি গণপ্রজাতন্ত্রী বাংলাদেশের প্রচলিত আইন অনুযায়ী পরিচালিত হবে।
          </p>
        </div>
      </section>
    </PolicyPageShell>
  );
}
