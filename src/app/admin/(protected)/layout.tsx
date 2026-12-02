import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/supabase/auth";
import { AdminShell } from "@/components/admin/admin-shell";

async function ProtectedAdminGate({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const admin = await requireAdminPage();

  return (
    <AdminShell adminName={admin.fullName} adminEmail={admin.email}>
      {children}
    </AdminShell>
  );
}

/**
 * Server-protected layout for all /admin/* dashboard routes (excluding /admin/login).
 */
export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Verifying administrator session...
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
