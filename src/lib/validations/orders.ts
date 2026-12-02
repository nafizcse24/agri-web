import { z } from "zod";
import type { OrderStatus, PaymentStatus } from "@/types/database";

export const ORDER_STATUS_VALUES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export const PAYMENT_STATUS_VALUES: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

/**
 * Allowed forward/terminal status transitions enforced identically in UI and SQL RPC.
 */
export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["pending", "confirmed", "processing", "cancelled"],
  confirmed: ["confirmed", "processing", "shipped", "cancelled"],
  processing: ["processing", "shipped", "cancelled"],
  shipped: ["shipped", "delivered", "returned"],
  delivered: ["delivered", "returned"],
  cancelled: ["cancelled"],
  returned: ["returned"],
};

const optionalTrackingUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Tracking URL must start with http:// or https://",
  )
  .optional()
  .default("");

export const updateOrderSchema = z.object({
  orderStatus: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "returned",
  ]),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]),
  courierName: z.string().trim().max(120).optional().default(""),
  consignmentId: z.string().trim().max(120).optional().default(""),
  trackingUrl: optionalTrackingUrl,
  shippedAt: z.string().trim().optional().default(""),
  deliveryChargeBdt: z.coerce
    .number()
    .finite()
    .min(0, "Delivery charge cannot be negative.")
    .max(50_000),
  courierNotes: z.string().trim().max(500).optional().default(""),
  adminNote: z.string().trim().max(500).optional().default(""),
  statusNote: z.string().trim().max(300).optional().default(""),
});

export type UpdateOrderFormValues = z.infer<typeof updateOrderSchema>;
