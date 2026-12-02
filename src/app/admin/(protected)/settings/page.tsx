import { getAdminStoreSettings } from "@/lib/services/admin";
import { AdminSettingsForm } from "@/components/admin/admin-settings-form";

export default async function AdminSettingsPage() {
  const settings = await getAdminStoreSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
          Configuration
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
          Store &amp; Delivery Settings
        </h1>
      </div>

      <AdminSettingsForm settings={settings} focusSection="all" />
    </div>
  );
}
