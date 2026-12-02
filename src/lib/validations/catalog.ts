import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9-]+$/, "Invalid slug format.");

export const catalogQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  categorySlug: z.string().trim().max(160).optional(),
  minPriceBdt: z.number().finite().min(0).max(1_000_000).optional(),
  maxPriceBdt: z.number().finite().min(0).max(1_000_000).optional(),
  sort: z
    .enum(["newest", "price-asc", "price-desc", "featured"])
    .optional()
    .default("newest"),
  page: z.number().int().min(1).max(1000).optional().default(1),
  pageSize: z.number().int().min(1).max(48).optional().default(8),
});

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const storageImageFileSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  size: z
    .number()
    .int()
    .positive()
    .max(MAX_IMAGE_SIZE_BYTES, "Image must be 5 MB or smaller."),
});
