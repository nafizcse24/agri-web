"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Truck } from "lucide-react";
import type { AdminOrderDetail } from "@/lib/services/orders";
import {
  ALLOWED_ORDER_TRANSITIONS,
  PAYMENT_STATUS_VALUES,
  updateOrderSchema,
  type UpdateOrderFormValues,
} from "@/lib/validations/orders";
import { updateAdminOrderAction } from "@/lib/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminOrderEditorProps {
  order: AdminOrderDetail;
}

const COURIER_SUGGESTIONS = [
  "Steadfast Courier",
  "Pathao Courier",
  "RedX",
  "Sundarban Courier",
];

/**
 * Interactive Order Status, Payment Status, Manual Courier Entry, and Admin Notes editor.
 */
export function AdminOrderEditor({ order }: AdminOrderEditorProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const allowedNextStatuses = ALLOWED_ORDER_TRANSITIONS[order.orderStatus] ?? [
    order.orderStatus,
  ];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOrderFormValues>({
    resolver: zodResolver(updateOrderSchema) as Resolver<UpdateOrderFormValues>,
    defaultValues: {
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      courierName: order.courierName ?? "",
      consignmentId: order.consignmentId ?? "",
      trackingUrl: order.trackingUrl ?? "",
      shippedAt: order.shippedAt ? order.shippedAt.slice(0, 10) : "",
      deliveryChargeBdt: order.deliveryChargePoisha / 100,
      courierNotes: order.courierNotes ?? "",
      adminNote: order.adminNote ?? "",
      statusNote: "",
    },
  });

  const selectedStatus = watch("orderStatus");
  const selectedPaymentStatus = watch("paymentStatus");

  async function onSubmit(values: UpdateOrderFormValues) {
    setFeedback(null);

    if (
      (values.orderStatus === "cancelled" || values.orderStatus === "returned") &&
      values.orderStatus !== order.orderStatus &&
      !order.stockRestored
    ) {
      const confirmed = window.confirm(
        `Mark order ${order.orderNumber} as "${values.orderStatus}"? This will restore product stock once and lock the order status.`,
      );
      if (!confirmed) return;
    }

    const res = await updateAdminOrderAction(order.id, values);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });

    if (res.ok) {
      setValue("statusNote", "");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-heritage-red/30 bg-heritage-red-soft text-heritage-red"
              : "border-primary/25 bg-secondary text-primary"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Status & Payment */}
      <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-foreground">
          Order &amp; Payment Status
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Order Status"
            htmlFor="ord-status"
            error={errors.orderStatus?.message}
            helperText="Only valid next transitions are selectable."
          >
            <Select
              value={selectedStatus}
              onValueChange={(val) =>
                setValue(
                  "orderStatus",
                  (val as UpdateOrderFormValues["orderStatus"]) ??
                    order.orderStatus,
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger id="ord-status" className="w-full bg-white capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allowedNextStatuses.map((st) => (
                  <SelectItem key={st} value={st} className="capitalize">
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            label="Payment Status (COD)"
            htmlFor="ord-pay-status"
            error={errors.paymentStatus?.message}
          >
            <Select
              value={selectedPaymentStatus}
              onValueChange={(val) =>
                setValue(
                  "paymentStatus",
                  (val as UpdateOrderFormValues["paymentStatus"]) ??
                    order.paymentStatus,
                  { shouldValidate: true },
                )
              }
            >
              <SelectTrigger id="ord-pay-status" className="w-full bg-white capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_STATUS_VALUES.map((st) => (
                  <SelectItem key={st} value={st} className="capitalize">
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <FormField
          label="Status Change Note (Optional)"
          htmlFor="ord-status-note"
          error={errors.statusNote?.message}
        >
          <Input
            id="ord-status-note"
            placeholder="e.g. Confirmed via phone call with customer"
            {...register("statusNote")}
          />
        </FormField>
      </section>

      {/* Manual Courier Entry */}
      <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Truck className="size-4 text-harvest-orange" />
            <span>Manual Courier Details</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {COURIER_SUGGESTIONS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setValue("courierName", name)}
                className="rounded-full border border-border bg-secondary/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground hover:border-primary/40 hover:bg-secondary"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Courier Company"
            htmlFor="ord-courier"
            error={errors.courierName?.message}
          >
            <Input
              id="ord-courier"
              placeholder="e.g. Steadfast Courier"
              {...register("courierName")}
            />
          </FormField>

          <FormField
            label="Consignment / Tracking ID"
            htmlFor="ord-consignment"
            error={errors.consignmentId?.message}
          >
            <Input
              id="ord-consignment"
              placeholder="e.g. SF-9823412"
              className="font-mono text-xs"
              {...register("consignmentId")}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="Tracking URL (Optional)"
            htmlFor="ord-tracking-url"
            error={errors.trackingUrl?.message}
            className="sm:col-span-2"
          >
            <Input
              id="ord-tracking-url"
              type="url"
              placeholder="https://steadfast.com.bd/t/..."
              {...register("trackingUrl")}
            />
          </FormField>

          <FormField
            label="Shipping Date"
            htmlFor="ord-shipped-at"
            error={errors.shippedAt?.message}
          >
            <Input id="ord-shipped-at" type="date" {...register("shippedAt")} />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Delivery Charge (BDT ৳)"
            htmlFor="ord-delivery-charge"
            error={errors.deliveryChargeBdt?.message}
            helperText="Recalculates grand total cleanly."
          >
            <Input
              id="ord-delivery-charge"
              type="number"
              step="1"
              min="0"
              className="tabular-nums"
              {...register("deliveryChargeBdt")}
            />
          </FormField>

          <FormField
            label="Courier Notes"
            htmlFor="ord-courier-notes"
            error={errors.courierNotes?.message}
          >
            <Input
              id="ord-courier-notes"
              placeholder="Fragile / call before delivery"
              {...register("courierNotes")}
            />
          </FormField>
        </div>

        <FormField
          label="Internal Admin Note"
          htmlFor="ord-admin-note"
          error={errors.adminNote?.message}
        >
          <Textarea
            id="ord-admin-note"
            rows={2}
            placeholder="Private operational notes..."
            {...register("adminNote")}
          />
        </FormField>
      </section>

      <Button
        type="submit"
        variant="orange"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        <Save className="size-4" />
        <span>
          {isSubmitting ? "Updating Order..." : "Save Order & Courier Updates"}
        </span>
      </Button>
    </form>
  );
}
