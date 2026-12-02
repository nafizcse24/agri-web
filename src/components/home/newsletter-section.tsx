"use client";

import { useState } from "react";
import Link from "next/link";
import { Info, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Honest newsletter section: does not fake a backend subscription
 * before mailing-list storage is connected.
 */
export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [noticeVisible, setNoticeVisible] = useState(false);

  function handlePreviewSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNoticeVisible(true);
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border bg-white p-7 shadow-sm sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
              <Mail className="size-3.5 text-primary" />
              <span>Seasonal Harvest Updates</span>
            </p>
            <h2 className="font-bangla text-2xl font-bold text-foreground sm:text-3xl">
              নতুন মৌসুমি পণ্য ও সংগ্রহের খবর পেতে যুক্ত থাকুন
            </h2>
            <p className="font-bangla text-sm leading-relaxed text-muted-foreground">
              নতুন খেজুরের গুড়, আম বা মধুর মৌসুম শুরু হওয়ার সাথে সাথে আপডেট জানতে
              আমাদের সাথে যোগাযোগ রাখুন।
            </p>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <form
              onSubmit={handlePreviewSubmit}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for seasonal updates"
                className="h-11 bg-white"
              />
              <Button
                type="submit"
                variant="orange"
                size="lg"
                className="font-bangla shrink-0"
              >
                আপডেট পান
              </Button>
            </form>

            {noticeVisible ? (
              <p
                role="status"
                className="font-bangla flex items-start gap-2 rounded-xl border border-border bg-secondary px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
              >
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  নিউজলেটার সাবস্ক্রিপশন সেবাটি এখনো চালু হয়নি (ব্যাকএন্ড সংযুক্ত নয়)।
                  সরাসরি তথ্যের জন্য{" "}
                  <Link href="/contact" className="font-semibold text-harvest-orange underline">
                    যোগাযোগ পেজ
                  </Link>{" "}
                  ব্যবহার করুন।
                </span>
              </p>
            ) : (
              <p className="font-bangla text-xs text-muted-foreground">
                নিউজলেটার নোটিফিকেশন শীঘ্রই চালু হবে — কোনো স্প্যাম পাঠানো হবে না।
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
