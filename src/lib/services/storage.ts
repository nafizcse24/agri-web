import { randomUUID } from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/validations/env";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  storageImageFileSchema,
} from "@/lib/validations/catalog";

export type StorageBucketName = "product-images" | "category-images";

/**
 * Verifies a submitted public URL belongs strictly to this project's Supabase Storage bucket.
 */
export function isTrustedBucketPublicUrl(
  url: string,
  bucket: StorageBucketName,
): boolean {
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv();
  const base = NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "");
  const expectedPrefix = `${base}/storage/v1/object/public/${bucket}/`;
  return url.startsWith(expectedPrefix) && !url.includes("..");
}

const MIME_TO_EXT: Record<(typeof ALLOWED_IMAGE_MIME_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Validates image file MIME type and size (<= 5 MB).
 */
export function validateImageUpload(file: {
  name: string;
  type: string;
  size: number;
}) {
  const parsed = storageImageFileSchema.safeParse({
    name: file.name,
    type: file.type,
    size: file.size,
  });

  if (!parsed.success) {
    return {
      ok: false as const,
      error:
        parsed.error.issues[0]?.message ??
        `Unsupported image. Allowed: JPEG, PNG, WEBP up to ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB.`,
    };
  }

  return { ok: true as const, data: parsed.data };
}

/**
 * Generates a collision-safe, sanitized storage object path inside a bucket.
 */
export function buildSafeImagePath(
  folder: string,
  mimeType: (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
): string {
  const safeFolder =
    folder
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "general";
  const ext = MIME_TO_EXT[mimeType];
  return `${safeFolder}/${randomUUID()}.${ext}`;
}

/**
 * Uploads an image via the authenticated admin server client (enforced by Storage RLS).
 */
export async function uploadAdminStorageImage(params: {
  bucket: StorageBucketName;
  folder: string;
  file: File;
}) {
  const validation = validateImageUpload({
    name: params.file.name,
    type: params.file.type,
    size: params.file.size,
  });

  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const supabase = await createSupabaseServerClient();
  const objectPath = buildSafeImagePath(params.folder, validation.data.type);
  const buffer = Buffer.from(await params.file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(params.bucket)
    .upload(objectPath, buffer, {
      contentType: validation.data.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(params.bucket)
    .getPublicUrl(objectPath);

  return {
    path: objectPath,
    publicUrl: publicUrlData.publicUrl,
  };
}

/**
 * Removes an object from Supabase Storage via authenticated admin server client.
 */
export async function deleteAdminStorageImage(
  bucket: StorageBucketName,
  objectPath: string,
) {
  if (!objectPath || objectPath.includes("..")) {
    throw new Error("Invalid storage object path.");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage.from(bucket).remove([objectPath]);

  if (error) {
    throw new Error(`Storage delete failed: ${error.message}`);
  }
}
