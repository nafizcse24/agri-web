import { z } from "zod";

const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

export const cartItemPayloadSchema = z.object({
  productId: z.string().uuid("Invalid product reference."),
  quantity: z.number().int().min(1).max(100),
});

export const checkoutFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "গ্রাহকের নাম লিখুন (Full name required).")
    .max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(
      bdPhoneRegex,
      "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (e.g. 017XXXXXXXX).",
    ),
  division: z.string().trim().min(2, "বিভাগ নির্বাচন করুন (Division required)."),
  district: z.string().trim().min(2, "জেলা নির্বাচন করুন (District required)."),
  upazila: z
    .string()
    .trim()
    .min(2, "উপজেলা বা থানা লিখুন (Upazila/Thana required).")
    .max(100),
  deliveryAddress: z
    .string()
    .trim()
    .min(6, "বিস্তারিত ডেলিভারি ঠিকানা লিখুন (Full address required).")
    .max(400),
  customerNote: z.string().trim().max(400).optional().default(""),
  couponCode: z.string().trim().max(40).optional().default(""),
});

export const placeOrderRequestSchema = checkoutFormSchema.extend({
  idempotencyKey: z.string().uuid(),
  items: z
    .array(cartItemPayloadSchema)
    .min(1, "কার্ট খালি — অর্ডার করতে অন্তত একটি পণ্য যোগ করুন।"),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
export type PlaceOrderRequestValues = z.infer<typeof placeOrderRequestSchema>;
