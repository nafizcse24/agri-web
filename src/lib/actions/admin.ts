"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { Database } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminAction } from "@/lib/supabase/auth";
import { bdtToPoisha } from "@/lib/utils/currency";
import {
  deleteAdminStorageImage,
  isTrustedBucketPublicUrl,
  uploadAdminStorageImage,
} from "@/lib/services/storage";
import {
  categoryFormSchema,
  productFormSchema,
  storeSettingsSchema,
} from "@/lib/validations/admin";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
}

function extractStoragePath(
  publicUrl: string,
  bucket: "product-images" | "category-images",
): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return publicUrl.slice(idx + marker.length);
}

function parseTrustedUploadedUrls(
  rawJson: FormDataEntryValue | null,
  bucket: "product-images" | "category-images",
): string[] {
  if (typeof rawJson !== "string" || !rawJson.trim()) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is string =>
        typeof item === "string" && isTrustedBucketPublicUrl(item, bucket),
    );
  } catch {
    return [];
  }
}

function revalidateStoreAndAdmin() {
  updateTag("catalog");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/search");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
}

/**
 * Signs out the current admin user and redirects to /admin/login.
 */
export async function signOutAdminAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Creates a new product and uploads any attached images to Supabase Storage.
 */
export async function createProductAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const parsed = productFormSchema.safeParse({
      categoryId: formData.get("categoryId"),
      name: formData.get("name"),
      nameBn: formData.get("nameBn"),
      slug: formData.get("slug"),
      shortDescription: formData.get("shortDescription") ?? "",
      description: formData.get("description") ?? "",
      regularPriceBdt: formData.get("regularPriceBdt"),
      discountPriceBdt: formData.get("discountPriceBdt") ?? "",
      stockQuantity: formData.get("stockQuantity"),
      sku: formData.get("sku") ?? "",
      unitLabel: formData.get("unitLabel"),
      weightOrSize: formData.get("weightOrSize") ?? "",
      originLocation: formData.get("originLocation") ?? "",
      ingredients: formData.get("ingredients") ?? "",
      shelfLife: formData.get("shelfLife") ?? "",
      expiryInformation: formData.get("expiryInformation") ?? "",
      storageInstructions: formData.get("storageInstructions") ?? "",
      isFeatured: formData.get("isFeatured") === "true",
      isBestSeller: formData.get("isBestSeller") === "true",
      isActive: formData.get("isActive") !== "false",
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid product data.",
      };
    }

    const v = parsed.data;
    const discountPoisha =
      v.discountPriceBdt === "" || v.discountPriceBdt === undefined
        ? null
        : bdtToPoisha(v.discountPriceBdt);

    const { data: created, error: insertError } = await supabase
      .from("products")
      .insert({
        category_id: v.categoryId,
        name: v.name,
        name_bn: v.nameBn,
        slug: v.slug,
        short_description: v.shortDescription || null,
        description: v.description || null,
        regular_price_poisha: bdtToPoisha(v.regularPriceBdt),
        discount_price_poisha: discountPoisha,
        stock_quantity: v.stockQuantity,
        sku: v.sku || null,
        unit_label: v.unitLabel,
        weight_or_size: v.weightOrSize || null,
        origin_location: v.originLocation || null,
        ingredients: v.ingredients || null,
        shelf_life: v.shelfLife || null,
        expiry_information: v.expiryInformation || null,
        storage_instructions: v.storageInstructions || null,
        is_featured: v.isFeatured,
        is_best_seller: v.isBestSeller,
        is_active: v.isActive,
      })
      .select("id")
      .single();

    if (insertError || !created) {
      return {
        ok: false,
        message: insertError?.message ?? "Failed to create product.",
      };
    }

    const directUrls = parseTrustedUploadedUrls(
      formData.get("uploadedImageUrls"),
      "product-images",
    );

    const files = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    const allImageUrls = [...directUrls];
    for (const file of files) {
      const uploaded = await uploadAdminStorageImage({
        bucket: "product-images",
        folder: v.slug,
        file,
      });
      allImageUrls.push(uploaded.publicUrl);
    }

    for (let i = 0; i < allImageUrls.length; i += 1) {
      const { error: imgErr } = await supabase.from("product_images").insert({
        product_id: created.id,
        image_url: allImageUrls[i],
        alt_text: v.name,
        sort_order: i + 1,
      });

      if (imgErr) {
        return {
          ok: false,
          message: `Product saved, but image record failed: ${imgErr.message}`,
        };
      }
    }

    revalidateStoreAndAdmin();
    return {
      ok: true,
      message: "Product created successfully.",
      data: { id: created.id },
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to create product.",
    };
  }
}

/**
 * Updates an existing product and optionally uploads additional images.
 */
export async function updateProductAction(
  productId: string,
  formData: FormData,
): Promise<
  ActionResult<{
    uploadedImages: Array<{
      id: string;
      imageUrl: string;
      altText: string;
      sortOrder: number;
    }>;
  }>
> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const parsed = productFormSchema.safeParse({
      categoryId: formData.get("categoryId"),
      name: formData.get("name"),
      nameBn: formData.get("nameBn"),
      slug: formData.get("slug"),
      shortDescription: formData.get("shortDescription") ?? "",
      description: formData.get("description") ?? "",
      regularPriceBdt: formData.get("regularPriceBdt"),
      discountPriceBdt: formData.get("discountPriceBdt") ?? "",
      stockQuantity: formData.get("stockQuantity"),
      sku: formData.get("sku") ?? "",
      unitLabel: formData.get("unitLabel"),
      weightOrSize: formData.get("weightOrSize") ?? "",
      originLocation: formData.get("originLocation") ?? "",
      ingredients: formData.get("ingredients") ?? "",
      shelfLife: formData.get("shelfLife") ?? "",
      expiryInformation: formData.get("expiryInformation") ?? "",
      storageInstructions: formData.get("storageInstructions") ?? "",
      isFeatured: formData.get("isFeatured") === "true",
      isBestSeller: formData.get("isBestSeller") === "true",
      isActive: formData.get("isActive") !== "false",
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid product data.",
      };
    }

    const v = parsed.data;
    const discountPoisha =
      v.discountPriceBdt === "" || v.discountPriceBdt === undefined
        ? null
        : bdtToPoisha(v.discountPriceBdt);

    const { error: updateError } = await supabase
      .from("products")
      .update({
        category_id: v.categoryId,
        name: v.name,
        name_bn: v.nameBn,
        slug: v.slug,
        short_description: v.shortDescription || null,
        description: v.description || null,
        regular_price_poisha: bdtToPoisha(v.regularPriceBdt),
        discount_price_poisha: discountPoisha,
        stock_quantity: v.stockQuantity,
        sku: v.sku || null,
        unit_label: v.unitLabel,
        weight_or_size: v.weightOrSize || null,
        origin_location: v.originLocation || null,
        ingredients: v.ingredients || null,
        shelf_life: v.shelfLife || null,
        expiry_information: v.expiryInformation || null,
        storage_instructions: v.storageInstructions || null,
        is_featured: v.isFeatured,
        is_best_seller: v.isBestSeller,
        is_active: v.isActive,
      })
      .eq("id", productId);

    if (updateError) {
      return { ok: false, message: updateError.message };
    }

    const directUrls = parseTrustedUploadedUrls(
      formData.get("uploadedImageUrls"),
      "product-images",
    );

    const files = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    const insertedImages: Array<{
      id: string;
      imageUrl: string;
      altText: string;
      sortOrder: number;
    }> = [];

    if (directUrls.length > 0 || files.length > 0) {
      const { data: existingImgs } = await supabase
        .from("product_images")
        .select("sort_order")
        .eq("product_id", productId)
        .order("sort_order", { ascending: false })
        .limit(1);

      let nextSort = (existingImgs?.[0]?.sort_order ?? 0) + 1;

      const urlsToInsert = [...directUrls];
      for (const file of files) {
        const uploaded = await uploadAdminStorageImage({
          bucket: "product-images",
          folder: v.slug,
          file,
        });
        urlsToInsert.push(uploaded.publicUrl);
      }

      for (const imageUrl of urlsToInsert) {
        const { data: inserted, error: imgErr } = await supabase
          .from("product_images")
          .insert({
            product_id: productId,
            image_url: imageUrl,
            alt_text: v.name,
            sort_order: nextSort,
          })
          .select("id, image_url, alt_text, sort_order")
          .single();

        if (imgErr || !inserted) {
          return {
            ok: false,
            message: `Product details saved, but image attach failed: ${imgErr?.message ?? "unknown error"}`,
          };
        }

        insertedImages.push({
          id: inserted.id,
          imageUrl: inserted.image_url,
          altText: inserted.alt_text ?? v.name,
          sortOrder: inserted.sort_order,
        });
        nextSort += 1;
      }
    }

    revalidateStoreAndAdmin();
    revalidatePath(`/products/${v.slug}`);
    revalidatePath(`/admin/products/${productId}/edit`);

    return {
      ok: true,
      message: "Product updated successfully.",
      data: { uploadedImages: insertedImages },
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to update product.",
    };
  }
}

/**
 * Deletes a single product image record (and removes the file if stored in Supabase Storage).
 */
export async function deleteProductImageAction(
  imageId: string,
  productId: string,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { data: img } = await supabase
      .from("product_images")
      .select("id, image_url")
      .eq("id", imageId)
      .eq("product_id", productId)
      .maybeSingle();

    if (!img) {
      return { ok: false, message: "Image not found." };
    }

    const { error } = await supabase
      .from("product_images")
      .delete()
      .eq("id", imageId);

    if (error) {
      return { ok: false, message: error.message };
    }

    const storagePath = extractStoragePath(img.image_url, "product-images");
    if (storagePath) {
      await deleteAdminStorageImage("product-images", storagePath).catch(
        () => undefined,
      );
    }

    revalidateStoreAndAdmin();
    revalidatePath(`/admin/products/${productId}/edit`);
    return { ok: true, message: "Image removed." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to delete image.",
    };
  }
}

/**
 * Toggles product active or featured status.
 */
export async function toggleProductFlagAction(
  productId: string,
  field: "is_active" | "is_featured",
  nextValue: boolean,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const updatePayload: Database["public"]["Tables"]["products"]["Update"] =
      field === "is_active"
        ? { is_active: nextValue }
        : { is_featured: nextValue };

    const { error } = await supabase
      .from("products")
      .update(updatePayload)
      .eq("id", productId);

    if (error) {
      return { ok: false, message: error.message };
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: "Product updated." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Update failed.",
    };
  }
}

/**
 * Deletes a product if never ordered, or archives it (is_active = false) if referenced in order_items.
 */
export async function deleteOrArchiveProductAction(
  productId: string,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { count } = await supabase
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if ((count ?? 0) > 0) {
      const { error } = await supabase
        .from("products")
        .update({ is_active: false })
        .eq("id", productId);

      if (error) return { ok: false, message: error.message };

      revalidateStoreAndAdmin();
      return {
        ok: true,
        message: "Product archived (preserved for existing orders).",
      };
    }

    const { data: imgs } = await supabase
      .from("product_images")
      .select("image_url")
      .eq("product_id", productId);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) return { ok: false, message: error.message };

    for (const img of imgs ?? []) {
      const storagePath = extractStoragePath(img.image_url, "product-images");
      if (storagePath) {
        await deleteAdminStorageImage("product-images", storagePath).catch(
          () => undefined,
        );
      }
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: "Product deleted permanently." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Delete failed.",
    };
  }
}

/**
 * Creates or updates a category, optionally uploading a category image.
 */
export async function upsertCategoryAction(
  categoryId: string | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const parsed = categoryFormSchema.safeParse({
      name: formData.get("name"),
      nameBn: formData.get("nameBn"),
      slug: formData.get("slug"),
      description: formData.get("description") ?? "",
      sortOrder: formData.get("sortOrder") ?? 0,
      isActive: formData.get("isActive") !== "false",
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid category data.",
      };
    }

    const v = parsed.data;
    let imageUrl: string | undefined;

    const directUrls = parseTrustedUploadedUrls(
      formData.get("uploadedImageUrls"),
      "category-images",
    );
    if (directUrls[0]) {
      imageUrl = directUrls[0];
    } else {
      const imageFile = formData.get("image");
      if (imageFile instanceof File && imageFile.size > 0) {
        const uploaded = await uploadAdminStorageImage({
          bucket: "category-images",
          folder: v.slug,
          file: imageFile,
        });
        imageUrl = uploaded.publicUrl;
      }
    }

    if (categoryId) {
      const payload: Database["public"]["Tables"]["categories"]["Update"] = {
        name: v.name,
        name_bn: v.nameBn,
        slug: v.slug,
        description: v.description || null,
        sort_order: v.sortOrder,
        is_active: v.isActive,
      };
      if (imageUrl) payload.image_url = imageUrl;

      const { error } = await supabase
        .from("categories")
        .update(payload)
        .eq("id", categoryId);

      if (error) return { ok: false, message: error.message };
    } else {
      const { error } = await supabase.from("categories").insert({
        name: v.name,
        name_bn: v.nameBn,
        slug: v.slug,
        description: v.description || null,
        image_url: imageUrl ?? null,
        sort_order: v.sortOrder,
        is_active: v.isActive,
      });

      if (error) return { ok: false, message: error.message };
    }

    revalidateStoreAndAdmin();
    revalidatePath(`/category/${v.slug}`);
    return {
      ok: true,
      message: categoryId ? "Category updated." : "Category created.",
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to save category.",
    };
  }
}

/**
 * Toggles category active status.
 */
export async function toggleCategoryActiveAction(
  categoryId: string,
  nextActive: boolean,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("categories")
      .update({ is_active: nextActive })
      .eq("id", categoryId);

    if (error) return { ok: false, message: error.message };

    revalidateStoreAndAdmin();
    return { ok: true, message: "Category status updated." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Update failed.",
    };
  }
}

/**
 * Deletes a category only when no products reference it.
 */
export async function deleteCategoryAction(
  categoryId: string,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const supabase = await createSupabaseServerClient();

    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        message: `Cannot delete: ${count} product(s) still belong to this category. Reassign or deactivate instead.`,
      };
    }

    const { data: cat } = await supabase
      .from("categories")
      .select("image_url")
      .eq("id", categoryId)
      .maybeSingle();

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (error) return { ok: false, message: error.message };

    if (cat?.image_url) {
      const storagePath = extractStoragePath(cat.image_url, "category-images");
      if (storagePath) {
        await deleteAdminStorageImage("category-images", storagePath).catch(
          () => undefined,
        );
      }
    }

    revalidateStoreAndAdmin();
    return { ok: true, message: "Category deleted." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Delete failed.",
    };
  }
}

/**
 * Updates store contact, social links, and delivery settings.
 */
export async function updateStoreSettingsAction(
  settingsId: string,
  rawValues: unknown,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = storeSettingsSchema.safeParse(rawValues);
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid settings data.",
      };
    }

    const v = parsed.data;
    const supabase = await createSupabaseServerClient();

    const payload = {
      store_name: v.storeName,
      store_name_bn: v.storeNameBn,
      contact_phone: v.contactPhone || null,
      contact_email: v.contactEmail || null,
      whatsapp_number: v.whatsappNumber || null,
      facebook_url: v.facebookUrl || null,
      instagram_url: v.instagramUrl || null,
      address: v.address || null,
      default_delivery_charge_poisha: bdtToPoisha(v.defaultDeliveryChargeBdt),
      inside_dhaka_delivery_charge_poisha:
        v.insideDhakaDeliveryChargeBdt === "" ||
        v.insideDhakaDeliveryChargeBdt === undefined
          ? null
          : bdtToPoisha(v.insideDhakaDeliveryChargeBdt),
      outside_dhaka_delivery_charge_poisha:
        v.outsideDhakaDeliveryChargeBdt === "" ||
        v.outsideDhakaDeliveryChargeBdt === undefined
          ? null
          : bdtToPoisha(v.outsideDhakaDeliveryChargeBdt),
      free_delivery_threshold_poisha:
        v.freeDeliveryThresholdBdt === "" ||
        v.freeDeliveryThresholdBdt === undefined
          ? null
          : bdtToPoisha(v.freeDeliveryThresholdBdt),
    };

    if (settingsId) {
      const { error } = await supabase
        .from("store_settings")
        .update(payload)
        .eq("id", settingsId);
      if (error) return { ok: false, message: error.message };
    } else {
      const { error } = await supabase.from("store_settings").insert(payload);
      if (error) return { ok: false, message: error.message };
    }

    updateTag("store-settings");
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/shipping-policy");
    revalidatePath("/admin/settings");
    revalidatePath("/admin/settings/store");
    revalidatePath("/admin/settings/delivery");

    return { ok: true, message: "Settings saved successfully." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to save settings.",
    };
  }
}
