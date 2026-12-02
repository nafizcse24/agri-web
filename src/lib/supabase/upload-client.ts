import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSignedImageUploadsAction } from "@/lib/actions/storage";
import type { StorageBucketName } from "@/lib/services/storage";

/**
 * Validates and uploads one or more image files directly from the browser
 * to Supabase Storage via server-signed upload URLs.
 */
export async function uploadAdminImagesDirectly(params: {
  bucket: StorageBucketName;
  folder: string;
  files: File[];
}): Promise<{ ok: true; publicUrls: string[] } | { ok: false; message: string }> {
  if (params.files.length === 0) {
    return { ok: true, publicUrls: [] };
  }

  const prep = await createSignedImageUploadsAction({
    bucket: params.bucket,
    folder: params.folder,
    files: params.files.map((f) => ({
      name: f.name,
      type: f.type,
      size: f.size,
    })),
  });

  if (!prep.ok) {
    return prep;
  }

  const supabase = createSupabaseBrowserClient();
  const publicUrls: string[] = [];

  for (let i = 0; i < params.files.length; i += 1) {
    const file = params.files[i];
    const target = prep.targets[i];

    const { error } = await supabase.storage
      .from(params.bucket)
      .uploadToSignedUrl(target.path, target.token, file, {
        contentType: target.contentType,
        upsert: false,
      });

    if (error) {
      return {
        ok: false,
        message: `Upload failed for ${file.name}: ${error.message}`,
      };
    }

    publicUrls.push(target.publicUrl);
  }

  return { ok: true, publicUrls };
}
