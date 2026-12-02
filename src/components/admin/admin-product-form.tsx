"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/admin";
import {
  createProductAction,
  deleteProductImageAction,
  updateProductAction,
} from "@/lib/actions/admin";
import { uploadAdminImagesDirectly } from "@/lib/supabase/upload-client";
import type { AdminCategoryRow, AdminProductRow } from "@/lib/services/admin";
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

interface AdminProductFormProps {
  mode: "create" | "edit";
  categories: AdminCategoryRow[];
  initialProduct?: AdminProductRow;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Reusable Add/Edit Product form with React Hook Form + Zod and multi-image Storage upload.
 */
export function AdminProductForm({
  mode,
  categories,
  initialProduct,
}: AdminProductFormProps) {
  const router = useRouter();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState(
    initialProduct?.images ?? [],
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const defaultCategoryId =
    initialProduct?.categoryId ?? categories[0]?.id ?? "";

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as Resolver<ProductFormValues>,
    defaultValues: {
      categoryId: defaultCategoryId,
      name: initialProduct?.name ?? "",
      nameBn: initialProduct?.nameBn ?? "",
      slug: initialProduct?.slug ?? "",
      shortDescription: initialProduct?.shortDescription ?? "",
      description: initialProduct?.description ?? "",
      regularPriceBdt: initialProduct
        ? initialProduct.regularPricePoisha / 100
        : 0,
      discountPriceBdt:
        initialProduct?.discountPricePoisha !== null &&
        initialProduct?.discountPricePoisha !== undefined
          ? initialProduct.discountPricePoisha / 100
          : "",
      stockQuantity: initialProduct?.stockQuantity ?? 0,
      sku: initialProduct?.sku ?? "",
      unitLabel: initialProduct?.unitLabel ?? "piece",
      weightOrSize: initialProduct?.weightOrSize ?? "",
      originLocation: initialProduct?.originLocation ?? "",
      ingredients: initialProduct?.ingredients ?? "",
      shelfLife: initialProduct?.shelfLife ?? "",
      expiryInformation: initialProduct?.expiryInformation ?? "",
      storageInstructions: initialProduct?.storageInstructions ?? "",
      isFeatured: initialProduct?.isFeatured ?? false,
      isBestSeller: initialProduct?.isBestSeller ?? false,
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const currentCategoryId = watch("categoryId");
  const isFeatured = watch("isFeatured");
  const isBestSeller = watch("isBestSeller");
  const isActive = watch("isActive");

  function isAllowedImageFile(f: File): boolean {
    const t = f.type.toLowerCase();
    if (["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(t)) {
      return true;
    }
    const ext = f.name.split(".").pop()?.toLowerCase();
    return ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp";
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const valid: File[] = [];
    for (const f of files) {
      if (!isAllowedImageFile(f)) {
        setStatusMessage({
          type: "error",
          text: `${f.name}: Only JPEG, PNG, or WEBP images are allowed.`,
        });
        continue;
      }
      if (f.size > 5 * 1024 * 1024) {
        setStatusMessage({
          type: "error",
          text: `${f.name}: Image must be 5 MB or smaller.`,
        });
        continue;
      }
      valid.push(f);
    }
    setSelectedFiles((prev) => [...prev, ...valid]);
    e.target.value = "";
  }

  async function handleRemoveExistingImage(imageId: string) {
    if (!initialProduct) return;
    const res = await deleteProductImageAction(imageId, initialProduct.id);
    if (!res.ok) {
      setStatusMessage({ type: "error", text: res.message });
      return;
    }
    setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    setStatusMessage({ type: "success", text: res.message });
  }

  async function onSubmit(values: ProductFormValues) {
    setStatusMessage(null);
    let uploadedUrls: string[] = [];

    if (selectedFiles.length > 0) {
      const uploadRes = await uploadAdminImagesDirectly({
        bucket: "product-images",
        folder: values.slug || "product",
        files: selectedFiles,
      });

      if (!uploadRes.ok) {
        setStatusMessage({ type: "error", text: uploadRes.message });
        return;
      }
      uploadedUrls = uploadRes.publicUrls;
    }

    const fd = new FormData();
    fd.set("categoryId", values.categoryId);
    fd.set("name", values.name);
    fd.set("nameBn", values.nameBn);
    fd.set("slug", values.slug);
    fd.set("shortDescription", values.shortDescription ?? "");
    fd.set("description", values.description ?? "");
    fd.set("regularPriceBdt", String(values.regularPriceBdt));
    fd.set(
      "discountPriceBdt",
      values.discountPriceBdt === "" || values.discountPriceBdt === undefined
        ? ""
        : String(values.discountPriceBdt),
    );
    fd.set("stockQuantity", String(values.stockQuantity));
    fd.set("sku", values.sku ?? "");
    fd.set("unitLabel", values.unitLabel);
    fd.set("weightOrSize", values.weightOrSize ?? "");
    fd.set("originLocation", values.originLocation ?? "");
    fd.set("ingredients", values.ingredients ?? "");
    fd.set("shelfLife", values.shelfLife ?? "");
    fd.set("expiryInformation", values.expiryInformation ?? "");
    fd.set("storageInstructions", values.storageInstructions ?? "");
    fd.set("isFeatured", String(values.isFeatured));
    fd.set("isBestSeller", String(values.isBestSeller));
    fd.set("isActive", String(values.isActive));
    if (uploadedUrls.length > 0) {
      fd.set("uploadedImageUrls", JSON.stringify(uploadedUrls));
    }

    if (mode === "create") {
      const res = await createProductAction(fd);
      if (!res.ok) {
        setStatusMessage({ type: "error", text: res.message });
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } else if (initialProduct) {
      const res = await updateProductAction(initialProduct.id, fd);
      if (!res.ok) {
        setStatusMessage({ type: "error", text: res.message });
        return;
      }
      if (res.data?.uploadedImages?.length) {
        setExistingImages((prev) => [...prev, ...res.data!.uploadedImages]);
      }
      setSelectedFiles([]);
      setStatusMessage({ type: "success", text: res.message });
      router.refresh();
    }
  }

  function onInvalid() {
    setStatusMessage({
      type: "error",
      text: "Please check highlighted required fields above before saving.",
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-8">
      {statusMessage ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            statusMessage.type === "error"
              ? "border-heritage-red/30 bg-heritage-red-soft text-heritage-red"
              : "border-primary/25 bg-secondary text-primary"
          }`}
        >
          {statusMessage.text}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Fields */}
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Basic Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Bangla Name (বাংলা নাম)"
                htmlFor="prod-name-bn"
                required
                error={errors.nameBn?.message}
              >
                <Input
                  id="prod-name-bn"
                  placeholder="যেমন: সুন্দরবনের খলিশা মধু"
                  className="font-bangla"
                  {...register("nameBn")}
                />
              </FormField>

              <FormField
                label="English Name"
                htmlFor="prod-name"
                required
                error={errors.name?.message}
              >
                <Input
                  id="prod-name"
                  placeholder="e.g. Sundarbans Raw Khalisha Honey"
                  {...register("name")}
                  onBlur={(e) => {
                    if (mode === "create" && !getValues("slug")) {
                      setValue("slug", slugify(e.target.value), {
                        shouldValidate: true,
                      });
                    }
                  }}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="URL Slug"
                htmlFor="prod-slug"
                required
                error={errors.slug?.message}
                helperText="Lowercase letters, numbers, and hyphens only."
              >
                <Input
                  id="prod-slug"
                  placeholder="sundarbans-raw-khalisha-honey"
                  className="font-mono text-xs"
                  {...register("slug")}
                />
              </FormField>

              <FormField
                label="Category"
                htmlFor="prod-category"
                required
                error={errors.categoryId?.message}
              >
                <Select
                  value={currentCategoryId}
                  onValueChange={(val) =>
                    setValue("categoryId", val ?? "", { shouldValidate: true })
                  }
                >
                  <SelectTrigger id="prod-category" className="w-full bg-white">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem
                        key={cat.id}
                        value={cat.id}
                        className="font-bangla"
                      >
                        {cat.nameBn} ({cat.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField
              label="Short Description (সংক্ষিপ্ত বিবরণ)"
              htmlFor="prod-short-desc"
              error={errors.shortDescription?.message}
            >
              <Input
                id="prod-short-desc"
                className="font-bangla"
                placeholder="One-line highlight shown above full description"
                {...register("shortDescription")}
              />
            </FormField>

            <FormField
              label="Full Description (বিস্তারিত বিবরণ)"
              htmlFor="prod-desc"
              error={errors.description?.message}
            >
              <Textarea
                id="prod-desc"
                rows={4}
                className="font-bangla"
                placeholder="Origin story, usage, and quality details..."
                {...register("description")}
              />
            </FormField>
          </section>

          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Origin, Pack &amp; Food Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                label="Origin Location"
                htmlFor="prod-origin"
                error={errors.originLocation?.message}
              >
                <Input
                  id="prod-origin"
                  placeholder="e.g. Satkhira / Jashore"
                  {...register("originLocation")}
                />
              </FormField>

              <FormField
                label="Weight or Size"
                htmlFor="prod-weight"
                error={errors.weightOrSize?.message}
              >
                <Input
                  id="prod-weight"
                  placeholder="e.g. 500g Glass Jar"
                  {...register("weightOrSize")}
                />
              </FormField>

              <FormField
                label="Unit Label"
                htmlFor="prod-unit"
                required
                error={errors.unitLabel?.message}
              >
                <Input
                  id="prod-unit"
                  placeholder="kg, jar, litre, piece"
                  {...register("unitLabel")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Ingredients (where applicable)"
                htmlFor="prod-ingredients"
                error={errors.ingredients?.message}
              >
                <Input
                  id="prod-ingredients"
                  className="font-bangla"
                  placeholder="১০০% খাঁটি উপাদান..."
                  {...register("ingredients")}
                />
              </FormField>

              <FormField
                label="Shelf Life (where applicable)"
                htmlFor="prod-shelf"
                error={errors.shelfLife?.message}
              >
                <Input
                  id="prod-shelf"
                  className="font-bangla"
                  placeholder="e.g. ১২ মাস"
                  {...register("shelfLife")}
                />
              </FormField>
            </div>

            <FormField
              label="Expiry Information"
              htmlFor="prod-expiry"
              error={errors.expiryInformation?.message}
            >
              <Input
                id="prod-expiry"
                className="font-bangla"
                placeholder="e.g. প্যাকেটের গায়ে ব্যাচ ও তারিখ উল্লেখ থাকে"
                {...register("expiryInformation")}
              />
            </FormField>

            <FormField
              label="Storage Instructions"
              htmlFor="prod-storage"
              error={errors.storageInstructions?.message}
            >
              <Textarea
                id="prod-storage"
                rows={2}
                className="font-bangla"
                placeholder="e.g. শুষ্ক ও ঠান্ডা জায়গায় সংরক্ষণ করুন..."
                {...register("storageInstructions")}
              />
            </FormField>
          </section>

          {/* Product Images */}
          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Product Images
                </h2>
                <p className="text-xs text-muted-foreground">
                  Upload JPEG, PNG, or WEBP files (max 5 MB each) to Supabase Storage.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/25 bg-secondary px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white">
                <ImagePlus className="size-4" />
                <span>Select Images</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileSelect}
                  className="sr-only"
                />
              </label>
            </div>

            {existingImages.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Saved Images ({existingImages.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {existingImages.map((img) => (
                    <div
                      key={img.id}
                      className="group relative overflow-hidden rounded-xl border border-border bg-secondary"
                    >
                      <div className="relative aspect-[4/3] w-full">
                        <Image
                          src={img.imageUrl}
                          alt={img.altText}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(img.id)}
                        aria-label="Remove saved image"
                        className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-heritage-red text-white shadow-sm transition-transform hover:scale-105"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedFiles.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-medium text-harvest-orange">
                  Queued for Upload ({selectedFiles.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedFiles.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs"
                    >
                      <span className="max-w-44 truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFiles((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        className="text-heritage-red hover:underline"
                      >
                        Remove
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Column: Pricing, Stock & Visibility */}
        <div className="space-y-6 lg:col-span-4">
          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Pricing &amp; Inventory
            </h2>

            <FormField
              label="Regular Price (BDT ৳)"
              htmlFor="prod-regular-price"
              required
              error={errors.regularPriceBdt?.message}
            >
              <Input
                id="prod-regular-price"
                type="number"
                step="0.01"
                min="0"
                className="tabular-nums"
                {...register("regularPriceBdt")}
              />
            </FormField>

            <FormField
              label="Discount Price (BDT ৳)"
              htmlFor="prod-discount-price"
              error={errors.discountPriceBdt?.message}
              helperText="Leave empty if no discount."
            >
              <Input
                id="prod-discount-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="Optional"
                className="tabular-nums"
                {...register("discountPriceBdt")}
              />
            </FormField>

            <FormField
              label="Stock Quantity"
              htmlFor="prod-stock"
              required
              error={errors.stockQuantity?.message}
            >
              <Input
                id="prod-stock"
                type="number"
                min="0"
                className="tabular-nums"
                {...register("stockQuantity")}
              />
            </FormField>

            <FormField
              label="SKU (Optional)"
              htmlFor="prod-sku"
              error={errors.sku?.message}
            >
              <Input
                id="prod-sku"
                placeholder="SHK-ORG-001"
                className="font-mono text-xs"
                {...register("sku")}
              />
            </FormField>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Visibility &amp; Placement
            </h2>

            <label className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
              <span>Active (Visible in Store)</span>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setValue("isActive", e.target.checked)}
                className="size-4 accent-primary"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
              <span>Featured Product</span>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setValue("isFeatured", e.target.checked)}
                className="size-4 accent-harvest-orange"
              />
            </label>

            <label className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
              <span>Best Seller Section</span>
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setValue("isBestSeller", e.target.checked)}
                className="size-4 accent-harvest-orange"
              />
            </label>
          </section>

          <div className="flex flex-col gap-2.5">
            <Button
              type="submit"
              variant="orange"
              size="lg"
              disabled={isSubmitting}
              className="w-full"
            >
              <Save className="size-4" />
              <span>
                {isSubmitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create Product"
                    : "Save Changes"}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              render={<Link href="/admin/products" />}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
