import { getAdminCustomers } from "@/lib/services/admin";
import { AdminCustomersTable } from "@/components/admin/admin-customers-table";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
          Admin Only · Protected Data
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
          Customer Directory
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View customer order history and delivery regions derived from placed orders.
        </p>
      </div>

      <AdminCustomersTable customers={customers} />
    </div>
  );
}
