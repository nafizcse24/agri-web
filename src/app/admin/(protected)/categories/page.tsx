import { getAdminCategories } from "@/lib/services/admin";
import { AdminCategoriesManager } from "@/components/admin/admin-categories-manager";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return <AdminCategoriesManager categories={categories} />;
}
