import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "সাধারণ জিজ্ঞাসা · FAQ",
  description:
    "শিকড় (Shikor) থেকে অর্ডার, ক্যাশ অন ডেলিভারি, কুরিয়ার সময় এবং রিটার্ন নীতিমালা সম্পর্কে সাধারণ প্রশ্নোত্তর।",
};

const FAQS = [
  {
    qBn: "অর্ডার করতে কি লগইন করতে হবে?",
    qEn: "Do I need to sign in to place an order?",
    aBn: "ওয়েবসাইটের সব পণ্য লগইন ছাড়াই দেখা এবং কার্টে যোগ করা যায়। তবে অর্ডার কনফার্ম করার আগে গুগল (Google) অ্যাকাউন্ট দিয়ে এক ক্লিকে সাইন ইন করা বাধ্যতামূলক, যাতে আপনার অর্ডার ও কুরিয়ার ট্র্যাকিং নিরাপদ থাকে।",
  },
  {
    qBn: "পেমেন্ট করার পদ্ধতি কী?",
    qEn: "What payment methods are accepted?",
    aBn: "বর্তমানে আমরা সম্পূর্ণ ক্যাশ অন ডেলিভারি (COD) সুবিধা দিচ্ছি। পণ্য আপনার হাতে পৌঁছানোর পর ডেলিভারি ম্যানের কাছে মূল্য পরিশোধ করবেন।",
  },
  {
    qBn: "ডেলিভারি চার্জ কত টাকা?",
    qEn: "How much is the delivery charge?",
    aBn: "ঢাকা মেট্রো/জেলার ভেতরে ডেলিভারি চার্জ ৳৭০ এবং ঢাকার বাইরে সারা বাংলাদেশের যেকোনো জেলায় ডেলিভারি চার্জ ৳১৩০।",
  },
  {
    qBn: "পণ্য পৌঁছাতে কত দিন সময় লাগে?",
    qEn: "How long does delivery take?",
    aBn: "ঢাকার ভেতরে সাধারণত ১ থেকে ২ কর্মদিবস এবং ঢাকার বাইরে কুরিয়ারের মাধ্যমে ২ থেকে ৪ কর্মদিবস সময় লাগে।",
  },
  {
    qBn: "আমি কি প্রোমো কুপন কোড ব্যবহার করতে পারি?",
    qEn: "Can I use a promo coupon code at checkout?",
    aBn: "হ্যাঁ, চেকআউট পেজে 'Have a Coupon?' সেকশনে আপনার বৈধ কুপন কোড লিখে Apply বাটনে চাপ দিলে সাথে সাথে ডিসকাউন্ট হিসাব হয়ে যাবে।",
  },
  {
    qBn: "পণ্য ভাঙা বা নষ্ট অবস্থায় পেলে করণীয় কী?",
    qEn: "What if my item arrives damaged or incorrect?",
    aBn: "ডেলিভারি পাওয়ার ২৪ ঘণ্টার মধ্যে ছবি বা আনবক্সিং ভিডিওসহ আমাদের হেল্পলাইন বা হোয়াটসঅ্যাপে জানালে আমরা বিনা খরচে প্রতিস্থাপন বা রিফান্ডের ব্যবস্থা করব।",
  },
];

export default function FaqPage() {
  return (
    <PolicyPageShell
      titleBn="সাধারণ জিজ্ঞাসা (FAQ)"
      titleEn="Frequently Asked Questions"
      subtitle="শিকড় থেকে কেনাকাটা, ক্যাশ অন ডেলিভারি ও পণ্য সংক্রান্ত সর্বাধিক জিজ্ঞাসিত প্রশ্নগুলোর উত্তর।"
      breadcrumbLabel="FAQ"
    >
      <div className="space-y-4">
        {FAQS.map((item) => (
          <details
            key={item.qEn}
            className="group rounded-2xl border border-border bg-card p-5 shadow-xs"
            open
          >
            <summary className="cursor-pointer list-none">
              <h2 className="font-bangla text-base font-bold text-foreground">
                {item.qBn}
              </h2>
              <p className="text-xs font-medium text-muted-foreground">
                {item.qEn}
              </p>
            </summary>
            <p className="font-bangla mt-3 border-t border-border/70 pt-3 text-sm leading-relaxed text-muted-foreground">
              {item.aBn}
            </p>
          </details>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-xs">
        <p className="font-bangla text-sm font-medium text-foreground">
          আরও কোনো প্রশ্ন আছে? আমাদের সাপোর্ট টিম সাহায্য করতে প্রস্তুত।
        </p>
        <div className="mt-4">
          <Button
            render={<Link href="/contact" />}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            যোগাযোগ করুন · Ask a Question
          </Button>
        </div>
      </div>
    </PolicyPageShell>
  );
}
