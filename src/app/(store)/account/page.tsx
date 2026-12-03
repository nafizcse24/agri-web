import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCustomerAccountData } from "@/lib/actions/customer";
import { CustomerAccountPanel } from "@/components/store/customer-account-panel";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট · My Account",
  description:
    "আপনার গুগল অ্যাকাউন্ট প্রোফাইল ও শিকড় অর্ডার হিস্ট্রি পরিচালনা করুন।",
};

async function AccountContent() {
  await connection();
  const account = await getCustomerAccountData();

  if (!account) {
    redirect("/login?next=/account");
  }

  return <CustomerAccountPanel account={account} />;
}

export default function CustomerAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="h-44 animate-pulse rounded-3xl bg-muted" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
