import type { Metadata } from "next";
import { Clock, MapPin, ShieldCheck, Truck } from "lucide-react";
import { PolicyPageShell } from "@/components/layout/policy-page-shell";
import { getPublicStoreSettings } from "@/lib/services/store-settings";
import { formatBDT } from "@/lib/utils/currency";

export const metadata: Metadata = {
  title: "ডেলিভারি নীতিমালা · Shipping Policy",
  description:
    "ঢাকার ভেতরে ও বাইরে ৬৪ জেলায় শিকড়ের কুরিয়ার ডেলিভারি চার্জ, সময়সীমা এবং ক্যাশ অন ডেলিভারি নিয়মাবলি।",
};

export default async function ShippingPolicyPage() {
  const settings = await getPublicStoreSettings();

  return (
    <PolicyPageShell
      titleBn="ডেলিভারি ও শিপিং নীতিমালা"
      titleEn="Nationwide Shipping & COD Policy"
      subtitle="বাংলাদেশের ৮টি বিভাগ ও ৬৪টি জেলায় নিরাপদ প্যাকেজিং এবং স্বচ্ছ ডেলিভারি চার্জের মাধ্যমে পণ্য পৌঁছে দেওয়া হয়।"
      breadcrumbLabel="Shipping Policy"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <MapPin className="size-3.5" />
            Inside Dhaka
          </div>
          <p className="text-2xl font-bold text-foreground tabular-nums">
            {formatBDT(settings.insideDhakaDeliveryChargePoisha)}
          </p>
          <p className="font-bangla mt-2 text-sm text-muted-foreground">
            ঢাকা মেট্রো এবং ঢাকা জেলার আওতাধীন এলাকায় হোম ডেলিভারি। আনুমানিক সময়:
            ১–২ কর্মদিবস।
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-harvest-orange/15 px-3 py-1 text-xs font-semibold text-harvest-orange">
            <Truck className="size-3.5" />
            Outside Dhaka (Nationwide)
          </div>
          <p className="text-2xl font-bold text-foreground tabular-nums">
            {formatBDT(settings.outsideDhakaDeliveryChargePoisha)}
          </p>
          <p className="font-bangla mt-2 text-sm text-muted-foreground">
            ঢাকার বাইরে দেশের বাকি ৬৩ জেলা ও উপজেলায় বিশ্বস্ত কুরিয়ার সার্ভিসের
            মাধ্যমে ডেলিভারি। আনুমানিক সময়: ২–৪ কর্মদিবস।
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h2 className="font-bangla text-lg font-bold text-foreground">
          ডেলিভারি সংক্রান্ত গুরুত্বপূর্ণ তথ্য
        </h2>
        <ul className="font-bangla mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">ক্যাশ অন ডেলিভারি (COD):</strong>{" "}
              সকল অর্ডারে পণ্য হাতে পেয়ে ডেলিভারি প্রতিনিধির কাছে সম্পূর্ণ বিল (পণ্যের
              দাম + ডেলিভারি চার্জ) পরিশোধ করার সুযোগ রয়েছে।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">অর্ডার কনফার্মেশন ও প্রসেসিং:</strong>{" "}
              বিকেল ৪টার আগে কনফার্ম হওয়া অর্ডার সাধারণত একই দিনে অথবা পরবর্তী
              কর্মদিবসে কুরিয়ারে হস্তান্তর করা হয়।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">কনসাইনমেন্ট ট্র্যাকিং:</strong>{" "}
              পণ্য কুরিয়ারে বুকিং হওয়ার পর অর্ডার কনফার্মেশন লিংকে কুরিয়ারের নাম ও
              ট্র্যাকিং নম্বর আপডেট করা হয়।
            </span>
          </li>
        </ul>
      </section>
    </PolicyPageShell>
  );
}
