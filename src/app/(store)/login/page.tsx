import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GoogleSignInButton } from "@/components/store/google-signin-button";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "সাইন ইন · Customer Sign In",
  description:
    "শিকড়ে গুগল অ্যাকাউন্ট দিয়ে সহজেই সাইন ইন করে অর্ডার হিস্ট্রি ও ডেলিভারি ট্র্যাকিং দেখুন।",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  await connection();
  const [resolved, supabase] = await Promise.all([
    searchParams,
    createSupabaseServerClient(),
  ]);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rawNext = resolved.next ?? "/account";
  const safeNext =
    rawNext.startsWith("/") &&
    !rawNext.startsWith("//") &&
    !rawNext.startsWith("/admin")
      ? rawNext
      : "/account";

  if (user) {
    redirect(safeNext);
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="space-y-6 rounded-3xl border border-border bg-white p-7 shadow-sm sm:p-9">
        <div className="space-y-2 text-center">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5 text-harvest-orange" />
            <span>Shikor Account</span>
          </div>
          <h1 className="font-bangla text-2xl font-bold tracking-tight text-foreground">
            {safeNext === "/checkout"
              ? "অর্ডার করতে সাইন ইন করুন · Sign in to Order"
              : "সাইন ইন করুন · Sign In"}
          </h1>
          <p className="font-bangla text-sm leading-relaxed text-muted-foreground">
            {safeNext === "/checkout"
              ? "পণ্য ব্রাউজ করা সবার জন্য উন্মুক্ত। অর্ডার সম্পন্ন ও ট্র্যাকিং নিশ্চিত করতে অনুগ্রহ করে আপনার গুগল অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
              : "এক ক্লিকে গুগল অ্যাকাউন্ট দিয়ে যুক্ত হোন এবং আপনার সকল অর্ডার ও কুরিয়ার ট্র্যাকিং এক জায়গায় দেখুন।"}
          </p>
        </div>

        {resolved.error ? (
          <div
            role="alert"
            className="rounded-xl border border-heritage-red/30 bg-heritage-red-soft px-3.5 py-2.5 text-xs font-medium text-heritage-red"
          >
            {resolved.error}
          </div>
        ) : null}

        <GoogleSignInButton nextPath={safeNext} />

        <div className="rounded-2xl border border-border bg-secondary/50 p-4 text-xs text-muted-foreground space-y-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <ShieldCheck className="size-4 text-primary" />
            <span className="font-bangla">অর্ডার করার আগে লগইন বাধ্যতামূলক</span>
          </p>
          <p className="font-bangla leading-relaxed">
            আপনি লগইন ছাড়াই ওয়েবসাইটের সব পণ্য দেখতে ও কার্টে যোগ করতে পারবেন;
            শুধুমাত্র অর্ডার কনফার্ম করার আগে গুগল সাইন-ইন প্রয়োজন হবে।
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <Button
            variant="ghost"
            size="sm"
            render={<Link href={safeNext === "/checkout" ? "/cart" : "/shop"} />}
            className="font-bangla w-full text-primary"
          >
            <ShoppingBag className="size-4" />
            <span>
              {safeNext === "/checkout"
                ? "কার্টে ফিরে যান · Back to Cart"
                : "পণ্য ব্রাউজ চালিয়ে যান · Browse Store"}
            </span>
          </Button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerLoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-muted-foreground">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}
