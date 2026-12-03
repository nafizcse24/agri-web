import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতিমালা · Privacy Policy",
  description:
    "শিকড় (Shikor) কীভাবে গ্রাহকের নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানার তথ্য সুরক্ষিত রাখে তা জানুন।",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      titleBn="গোপনীয়তা নীতিমালা"
      titleEn="Privacy Policy"
      subtitle="আপনার ব্যক্তিগত তথ্যের নিরাপত্তা আমাদের কাছে সর্বোচ্চ অগ্রাধিকার পায়।"
      breadcrumbLabel="Privacy Policy"
    >
      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8 space-y-5">
        <div>
          <h2 className="font-bangla flex items-center gap-2 text-lg font-bold text-foreground">
            <Lock className="size-4 text-primary" />
            আমরা কী কী তথ্য সংগ্রহ করি?
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            অর্ডার চেকআউট, গুগল সাইন-ইন বা যোগাযোগ ফর্ম ব্যবহার করার সময় আপনি যে নাম, মোবাইল
            নম্বর, বিভাগ/জেলা/উপজেলা ও ডেলিভারি ঠিকানা প্রদান করেন, কেবল সেই তথ্যই
            সংগ্রহ করা হয়। আপনার কার্টের পণ্য তালিকা আপনার ব্রাউজারের লোকাল স্টোরেজে
            সংরক্ষিত থাকে।
          </p>
        </div>

        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            তথ্যের ব্যবহার ও সুরক্ষা
          </h2>
          <ul className="font-bangla mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>আপনার অর্ডার কনফার্ম করা এবং সঠিক ঠিকানায় কুরিয়ার পৌঁছে দেওয়া।</li>
            <li>ডেলিভারি আপডেট বা অর্ডার সংক্রান্ত জরুরি যোগাযোগ করা।</li>
            <li>
              আমরা কখনোই গ্রাহকের ফোন নম্বর বা ঠিকানা তৃতীয় পক্ষের মার্কেটিং এজেন্সির
              কাছে বিক্রি বা শেয়ার করি না (কুরিয়ার ডেলিভারি সম্পন্ন করার প্রয়োজনীয় অংশ
              ব্যতীত)।
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-bangla text-lg font-bold text-foreground">
            তথ্য সংশোধন বা মুছে ফেলার অনুরোধ
          </h2>
          <p className="font-bangla mt-2 text-sm leading-relaxed text-muted-foreground">
            আপনি যেকোনো সময় আমাদের Contact Us পেজের মাধ্যমে আপনার অর্ডার বা যোগাযোগের
            তথ্য সংশোধন কিংবা মুছে ফেলার অনুরোধ করতে পারবেন।
          </p>
        </div>
      </section>
    </PolicyPageShell>
  );
}
