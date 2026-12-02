import { z } from "zod";

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Coupon code must be at least 3 characters.")
      .max(32, "Coupon code must be at most 32 characters.")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Only letters, numbers, hyphens, and underscores are allowed.",
      )
      .transform((val) => val.toUpperCase()),
    discountType: z.enum(["percentage", "fixed"]),
    discountValue: z.coerce
      .number()
      .finite()
      .positive("Discount value must be greater than zero."),
    minimumOrderAmountBdt: z.coerce
      .number()
      .finite()
      .min(0, "Minimum order cannot be negative.")
      .default(0),
    maximumDiscountBdt: z
      .union([
        z.literal(""),
        z.null(),
        z.coerce.number().finite().positive("Max discount must be positive."),
      ])
      .optional(),
    usageLimit: z
      .union([
        z.literal(""),
        z.null(),
        z.coerce
          .number()
          .int("Usage limit must be a whole number.")
          .positive("Usage limit must be at least 1."),
      ])
      .optional(),
    startsAt: z.string().trim().optional().or(z.literal("")),
    expiresAt: z.string().trim().optional().or(z.literal("")),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.discountType === "percentage") {
      if (!Number.isInteger(data.discountValue) || data.discountValue < 1 || data.discountValue > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["discountValue"],
          message: "Percentage discount must be a whole number between 1 and 100.",
        });
      }
    }

    if (data.startsAt && data.expiresAt) {
      const start = new Date(data.startsAt);
      const end = new Date(data.expiresAt);
      if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end < start) {
        ctx.addIssue({
          code: "custom",
          path: ["expiresAt"],
          message: "Expiry date must be on or after the start date.",
        });
      }
    }
  });

export type CouponFormInput = z.input<typeof couponFormSchema>;
export type CouponFormValues = z.output<typeof couponFormSchema>;
