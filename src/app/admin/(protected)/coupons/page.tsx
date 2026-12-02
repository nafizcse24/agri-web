import type { Metadata } from "next";
import { getAdminCoupons } from "@/lib/services/coupons";
import { AdminCouponsManager } from "@/components/admin/admin-coupons-manager";

export const metadata: Metadata = {
  title: "Coupons · Admin",
};

/**
 * Admin Coupon & Discount Management page (/admin/coupons).
 */
export default async function AdminCouponsPage() {
  const coupons = await getAdminCoupons();
  return <AdminCouponsManager coupons={coupons} />;
}
