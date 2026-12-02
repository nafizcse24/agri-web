import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getVerifiedAdmin } from "@/lib/supabase/auth";
import { BrandLogo } from "@/components/layout/brand-logo";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function AdminLoginContent({ searchParams }: AdminLoginPageProps) {
  await connection();
  const [admin, resolved] = await Promise.all([
    getVerifiedAdmin(),
    searchParams,
  ]);

  if (admin) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-border bg-white p-8 shadow-md">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
            <ShieldCheck className="size-3.5 text-harvest-orange" />
            Admin Only
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Sign In
          </h1>
          <p className="text-sm text-muted-foreground">
            Protected control panel for managing Shikor products, categories,
            inventory, orders, and store settings.
          </p>
        </div>

        <AdminLoginForm nextPath={resolved.next ?? "/admin"} />

        <div className="border-t border-border pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-harvest-orange hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage(props: AdminLoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading admin authentication...
        </div>
      }
    >
      <AdminLoginContent {...props} />
    </Suspense>
  );
}
