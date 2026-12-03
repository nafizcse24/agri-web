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
            সাইন ইন করুন · Sign In
          </h1>
          <p className="font-bangla text-sm leading-relaxed text-muted-foreground">
            এক ক্লিকে গুগল অ্যাকাউন্ট দিয়ে যুক্ত হোন এবং আপনার সকল অর্ডার ও
            কুরিয়ার ট্র্যাকিং এক জায়গায় দেখুন।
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
            <span className="font-bangla">অ্যাকাউন্ট ছাড়াও কেনাকাটা চালু আছে</span>
          </p>
          <p className="font-bangla leading-relaxed">
            গুগল লগইন সম্পূর্ণ ঐচ্ছিক — চাইলে গেস্ট হিসেবেও সরাসরি ক্যাশ অন
            ডেলিভারিতে অর্ডার করতে পারবেন।
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <Button
            variant="ghost"
            size="sm"
            render={<Link href={safeNext === "/checkout" ? "/checkout" : "/shop"} />}
            className="font-bangla w-full text-primary"
          >
            <ShoppingBag className="size-4" />
            <span>
              {safeNext === "/checkout"
                ? "লগইন ছাড়াই চেকআউটে ফিরুন · Guest Checkout"
                : "কেনাকাটা চালিয়ে যান · Continue Shopping"}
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
