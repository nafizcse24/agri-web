import { requireAdminAction } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AdminCouponRow = Database["public"]["Tables"]["coupons"]["Row"];

/**
 * Fetches all coupons ordered newest-first for the admin coupons dashboard.
 */
export async function getAdminCoupons(): Promise<AdminCouponRow[]> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load coupons: ${error.message}`);
  }

  return data ?? [];
}
