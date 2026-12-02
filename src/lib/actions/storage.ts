"use server";

import { z } from "zod";
import { requireAdminAction } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  buildSafeImagePath,
  validateImageUpload,
  type StorageBucketName,
} from "@/lib/services/storage";
import { ALLOWED_IMAGE_MIME_TYPES } from "@/lib/validations/catalog";

const signedUploadRequestSchema = z.object({
  bucket: z.enum(["product-images", "category-images"]),
  folder: z.string().trim().min(1).max(160),
  files: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        type: z.string(),
        size: z.number().int().positive(),
      }),
    )
    .min(1)
    .max(10),
});

export interface SignedImageUploadTarget {
  path: string;
  token: string;
  publicUrl: string;
  contentType: (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
}

function normalizeMimeType(
  rawType: string,
  fileName: string,
): string {
  const lower = rawType.trim().toLowerCase();
  if (lower === "image/jpg") return "image/jpeg";
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(lower)) {
    return lower;
  }
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return lower;
}

/**
 * Generates short-lived Supabase Storage signed upload URLs for verified admins.
 * Allows direct browser-to-Supabase uploads (bypassing Next.js/Vercel body limits).
 */
export async function createSignedImageUploadsAction(rawInput: {
  bucket: StorageBucketName;
  folder: string;
  files: Array<{ name: string; type: string; size: number }>;
}): Promise<
  | { ok: true; targets: SignedImageUploadTarget[] }
  | { ok: false; message: string }
> {
  try {
    await requireAdminAction();

    const parsed = signedUploadRequestSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid image upload request.",
      };
    }

    const admin = createSupabaseAdminClient();
    const targets: SignedImageUploadTarget[] = [];

    for (const file of parsed.data.files) {
      const normalizedType = normalizeMimeType(file.type, file.name);
      const validation = validateImageUpload({
        name: file.name,
        type: normalizedType,
        size: file.size,
      });

      if (!validation.ok) {
        return { ok: false, message: `${file.name}: ${validation.error}` };
      }

      const objectPath = buildSafeImagePath(
        parsed.data.folder,
        validation.data.type,
      );

      const { data, error } = await admin.storage
        .from(parsed.data.bucket)
        .createSignedUploadUrl(objectPath);

      if (error || !data) {
        return {
          ok: false,
          message: `Could not prepare upload for ${file.name}: ${error?.message ?? "unknown storage error"}`,
        };
      }

      const { data: pub } = admin.storage
        .from(parsed.data.bucket)
        .getPublicUrl(objectPath);

      targets.push({
        path: data.path,
        token: data.token,
        publicUrl: pub.publicUrl,
        contentType: validation.data.type,
      });
    }

    return { ok: true, targets };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to prepare image upload.",
    };
  }
}
