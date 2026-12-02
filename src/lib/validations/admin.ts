import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "English name is required.").max(120),
  nameBn: z.string().trim().min(2, "Bangla name is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(140)
    .regex(slugRegex, "Slug must use lowercase letters, numbers, and hyphens only."),
  description: z.string().trim().max(500).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const productFormSchema = z
  .object({
    categoryId: z.string().uuid("Select a valid category."),
    name: z.string().trim().min(2, "English product name is required.").max(160),
    nameBn: z.string().trim().min(2, "Bangla product name is required.").max(160),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required.")
      .max(160)
      .regex(slugRegex, "Slug must use lowercase letters, numbers, and hyphens only."),
    shortDescription: z.string().trim().max(320).optional().default(""),
    description: z.string().trim().max(4000).optional().default(""),
    regularPriceBdt: z.coerce
      .number()
      .finite()
      .positive("Regular price must be greater than 0.")
      .max(1_000_000),
    discountPriceBdt: z
      .union([
        z.literal(""),
        z.coerce.number().finite().min(0).max(1_000_000),
      ])
      .optional(),
    stockQuantity: z.coerce
      .number()
      .int("Stock must be a whole number.")
      .min(0, "Stock cannot be negative.")
      .max(1_000_000),
    sku: z.string().trim().max(80).optional().default(""),
    unitLabel: z.string().trim().min(1, "Unit label is required.").max(40),
    weightOrSize: z.string().trim().max(80).optional().default(""),
    originLocation: z.string().trim().max(120).optional().default(""),
    ingredients: z.string().trim().max(1000).optional().default(""),
    shelfLife: z.string().trim().max(200).optional().default(""),
    expiryInformation: z.string().trim().max(300).optional().default(""),
    storageInstructions: z.string().trim().max(500).optional().default(""),
    isFeatured: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (
        data.discountPriceBdt === undefined ||
        data.discountPriceBdt === ""
      ) {
        return true;
      }
      return data.discountPriceBdt <= data.regularPriceBdt;
    },
    {
      message: "Discount price cannot exceed regular price.",
      path: ["discountPriceBdt"],
    },
  );

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Must be a valid http(s) URL.",
  )
  .optional()
  .default("");

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(2, "Store name is required.").max(120),
  storeNameBn: z.string().trim().min(1, "Bangla store name is required.").max(120),
  contactPhone: z.string().trim().max(40).optional().default(""),
  contactEmail: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || z.string().email().safeParse(val).success,
      "Enter a valid contact email.",
    )
    .optional()
    .default(""),
  whatsappNumber: z.string().trim().max(30).optional().default(""),
  facebookUrl: optionalUrlSchema,
  instagramUrl: optionalUrlSchema,
  address: z.string().trim().max(300).optional().default(""),
  defaultDeliveryChargeBdt: z.coerce.number().finite().min(0).max(50_000),
  insideDhakaDeliveryChargeBdt: z
    .union([z.literal(""), z.coerce.number().finite().min(0).max(50_000)])
    .optional(),
  outsideDhakaDeliveryChargeBdt: z
    .union([z.literal(""), z.coerce.number().finite().min(0).max(50_000)])
    .optional(),
  freeDeliveryThresholdBdt: z
    .union([z.literal(""), z.coerce.number().finite().min(0).max(1_000_000)])
    .optional(),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type ProductFormValues = z.infer<typeof productFormSchema>;
export type StoreSettingsValues = z.infer<typeof storeSettingsSchema>;
