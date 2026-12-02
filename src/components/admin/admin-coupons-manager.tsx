"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit,
  Eye,
  EyeOff,
  Plus,
  Save,
  Ticket,
  Trash2,
  XCircle,
} from "lucide-react";
import type { AdminCouponRow } from "@/lib/services/coupons";
import {
  deleteCouponAction,
  toggleCouponActiveAction,
  upsertCouponAction,
} from "@/lib/actions/coupons";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AdminCouponsManagerProps {
  coupons: AdminCouponRow[];
}

function toDatetimeLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const tzOffsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Admin CRUD interface for promotional coupons supporting fixed BDT & percentage discounts.
 */
export function AdminCouponsManager({ coupons }: AdminCouponsManagerProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<AdminCouponRow | null>(null);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage",
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [minimumOrderBdt, setMinimumOrderBdt] = useState("0");
  const [maximumDiscountBdt, setMaximumDiscountBdt] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openCreateModal() {
    setEditingCoupon(null);
    setCode("");
    setDiscountType("percentage");
    setDiscountValue("10");
    setMinimumOrderBdt("500");
    setMaximumDiscountBdt("200");
    setUsageLimit("");
    setStartsAt("");
    setExpiresAt("");
    setIsActive(true);
    setFeedback(null);
    setModalOpen(true);
  }

  function openEditModal(coupon: AdminCouponRow) {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setDiscountType(coupon.discount_type);
    setDiscountValue(
      coupon.discount_type === "percentage"
        ? String(coupon.discount_value)
        : String(coupon.discount_value / 100),
    );
    setMinimumOrderBdt(String(coupon.minimum_order_amount_poisha / 100));
    setMaximumDiscountBdt(
      coupon.maximum_discount_poisha !== null
        ? String(coupon.maximum_discount_poisha / 100)
        : "",
    );
    setUsageLimit(coupon.usage_limit !== null ? String(coupon.usage_limit) : "");
    setStartsAt(toDatetimeLocalInput(coupon.starts_at));
    setExpiresAt(toDatetimeLocalInput(coupon.expires_at));
    setIsActive(coupon.is_active);
    setFeedback(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const res = await upsertCouponAction(editingCoupon?.id ?? null, {
      code,
      discountType,
      discountValue: Number(discountValue),
      minimumOrderAmountBdt: Number(minimumOrderBdt || 0),
      maximumDiscountBdt:
        discountType === "percentage" && maximumDiscountBdt.trim() !== ""
          ? Number(maximumDiscountBdt)
          : "",
      usageLimit: usageLimit.trim() !== "" ? Number(usageLimit) : "",
      startsAt,
      expiresAt,
      isActive,
    });

    setSaving(false);

    if (!res.ok) {
      setFeedback({ type: "error", text: res.message });
      return;
    }

    setModalOpen(false);
    setFeedback({ type: "success", text: res.message });
    router.refresh();
  }

  async function handleToggle(coupon: AdminCouponRow) {
    setFeedback(null);
    const res = await toggleCouponActiveAction(coupon.id, !coupon.is_active);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
    if (res.ok) router.refresh();
  }

  async function handleDelete(coupon: AdminCouponRow) {
    if (!window.confirm(`Delete coupon "${coupon.code}" permanently?`)) {
      return;
    }
    setFeedback(null);
    const res = await deleteCouponAction(coupon.id);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Coupons &amp; Discounts
          </h1>
          <p className="text-sm text-muted-foreground">
            Create fixed BDT or percentage promo codes validated server-side at checkout.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateModal}
          className="bg-harvest-orange text-white hover:bg-harvest-orange-hover"
        >
          <Plus className="mr-2 size-4" />
          New Coupon
        </Button>
      </div>

      {feedback ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <XCircle className="size-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Order / Cap</th>
                <th className="px-4 py-3">Usage</th>
                <th className="px-4 py-3">Validity Window</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    <Ticket className="mx-auto mb-2 size-7 text-muted-foreground/60" />
                    No coupons created yet. Click &ldquo;New Coupon&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => {
                  const discountLabel =
                    coupon.discount_type === "percentage"
                      ? `${coupon.discount_value}% OFF`
                      : `${formatBDT(coupon.discount_value)} OFF`;

                  const usageText = coupon.usage_limit
                    ? `${coupon.used_count} / ${coupon.usage_limit}`
                    : `${coupon.used_count} / ∞`;

                  return (
                    <tr key={coupon.id} className="hover:bg-secondary/20">
                      <td className="px-4 py-3 font-mono text-sm font-bold text-foreground">
                        {coupon.code}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className="border-harvest-orange/40 bg-harvest-orange/10 font-semibold text-harvest-orange"
                        >
                          {discountLabel}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                        <div>
                          Min: {formatBDT(coupon.minimum_order_amount_poisha)}
                        </div>
                        {coupon.maximum_discount_poisha !== null ? (
                          <div>
                            Max cap: {formatBDT(coupon.maximum_discount_poisha)}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-foreground tabular-nums">
                        {usageText}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <div>From: {formatShortDate(coupon.starts_at)}</div>
                        <div>Until: {formatShortDate(coupon.expires_at)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={coupon.is_active ? "success" : "outline"}
                        >
                          {coupon.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(coupon)}
                            title="Edit coupon"
                          >
                            <Edit className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggle(coupon)}
                            title={coupon.is_active ? "Deactivate" : "Activate"}
                          >
                            {coupon.is_active ? (
                              <EyeOff className="size-3.5" />
                            ) : (
                              <Eye className="size-3.5" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="border-destructive/30 text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(coupon)}
                            title="Delete coupon"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCoupon ? `Edit Coupon · ${editingCoupon.code}` : "Create Coupon"}
            </DialogTitle>
            <DialogDescription>
              Configure fixed BDT or percentage discount rules for guest COD checkout.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {feedback && modalOpen && feedback.type === "error" ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {feedback.text}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Coupon Code" htmlFor="coupon-code" required>
                <Input
                  id="coupon-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="SHIKOR10"
                  required
                />
              </FormField>

              <FormField label="Discount Type" htmlFor="coupon-type" required>
                <select
                  id="coupon-type"
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percentage" | "fixed")
                  }
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (৳ BDT)</option>
                </select>
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label={
                  discountType === "percentage"
                    ? "Discount (%)"
                    : "Discount Amount (BDT)"
                }
                htmlFor="coupon-value"
                required
              >
                <Input
                  id="coupon-value"
                  type="number"
                  min={1}
                  max={discountType === "percentage" ? 100 : undefined}
                  step={discountType === "percentage" ? 1 : 1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  required
                />
              </FormField>

              <FormField
                label="Minimum Order (BDT)"
                htmlFor="coupon-min-order"
              >
                <Input
                  id="coupon-min-order"
                  type="number"
                  min={0}
                  step={1}
                  value={minimumOrderBdt}
                  onChange={(e) => setMinimumOrderBdt(e.target.value)}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {discountType === "percentage" ? (
                <FormField
                  label="Max Discount Cap (BDT)"
                  htmlFor="coupon-max-discount"
                  helperText="Optional cap for percentage discounts"
                >
                  <Input
                    id="coupon-max-discount"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="No cap"
                    value={maximumDiscountBdt}
                    onChange={(e) => setMaximumDiscountBdt(e.target.value)}
                  />
                </FormField>
              ) : (
                <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground">
                  Fixed coupons deduct a flat BDT amount (capped at product subtotal).
                </div>
              )}

              <FormField
                label="Usage Limit"
                htmlFor="coupon-usage-limit"
                helperText="Leave blank for unlimited"
              >
                <Input
                  id="coupon-usage-limit"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Unlimited"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Starts At (Optional)" htmlFor="coupon-starts">
                <Input
                  id="coupon-starts"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </FormField>

              <FormField label="Expires At (Optional)" htmlFor="coupon-expires">
                <Input
                  id="coupon-expires"
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </FormField>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-primary"
              />
              Active immediately at checkout
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Save className="mr-2 size-4" />
                {saving
                  ? "Saving..."
                  : editingCoupon
                    ? "Save Changes"
                    : "Create Coupon"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
