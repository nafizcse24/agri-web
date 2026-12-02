"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Edit,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { AdminCategoryRow } from "@/lib/services/admin";
import {
  deleteCategoryAction,
  toggleCategoryActiveAction,
  upsertCategoryAction,
} from "@/lib/actions/admin";
import { uploadAdminImagesDirectly } from "@/lib/supabase/upload-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AdminCategoriesManagerProps {
  categories: AdminCategoryRow[];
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
 * Full Category CRUD UI with Storage image upload, display order, and safe delete.
 */
export function AdminCategoriesManager({
  categories,
}: AdminCategoriesManagerProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<AdminCategoryRow | null>(null);

  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openCreateModal() {
    setEditingCategory(null);
    setName("");
    setNameBn("");
    setSlug("");
    setDescription("");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setImageFile(null);
    setModalOpen(true);
  }

  function openEditModal(cat: AdminCategoryRow) {
    setEditingCategory(cat);
    setName(cat.name);
    setNameBn(cat.nameBn);
    setSlug(cat.slug);
    setDescription(cat.description);
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
    setImageFile(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const fd = new FormData();
    fd.set("name", name);
    fd.set("nameBn", nameBn);
    fd.set("slug", slug);
    fd.set("description", description);
    fd.set("sortOrder", sortOrder);
    fd.set("isActive", String(isActive));

    if (imageFile) {
      const uploadRes = await uploadAdminImagesDirectly({
        bucket: "category-images",
        folder: slug || "category",
        files: [imageFile],
      });

      if (!uploadRes.ok) {
        setSaving(false);
        setFeedback({ type: "error", text: uploadRes.message });
        return;
      }
      fd.set("uploadedImageUrls", JSON.stringify(uploadRes.publicUrls));
    }

    const res = await upsertCategoryAction(editingCategory?.id ?? null, fd);
    setSaving(false);

    if (!res.ok) {
      setFeedback({ type: "error", text: res.message });
      return;
    }

    setModalOpen(false);
    setFeedback({ type: "success", text: res.message });
    router.refresh();
  }

  async function handleToggleActive(cat: AdminCategoryRow) {
    const res = await toggleCategoryActiveAction(cat.id, !cat.isActive);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
    router.refresh();
  }

  async function handleDelete(cat: AdminCategoryRow) {
    if (
      !window.confirm(
        `Delete category "${cat.name}"? Deletion is blocked if products still belong to this category.`,
      )
    ) {
      return;
    }
    const res = await deleteCategoryAction(cat.id);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-harvest-orange">
            Store Taxonomy
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Category Management
          </h1>
        </div>

        <Button type="button" variant="orange" size="sm" onClick={openCreateModal}>
          <Plus className="size-4" />
          <span>Add Category</span>
        </Button>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-heritage-red/30 bg-heritage-red-soft text-heritage-red"
              : "border-primary/25 bg-secondary text-primary"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-xs uppercase text-muted-foreground">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Products</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-secondary/20">
                <td className="px-4 py-3 tabular-nums font-semibold text-primary">
                  {cat.sortOrder}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                      {cat.imageUrl ? (
                        <Image
                          src={cat.imageUrl}
                          alt={cat.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-bangla font-semibold text-foreground">
                        {cat.nameBn}
                      </p>
                      <p className="text-xs text-muted-foreground">{cat.name}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {cat.slug}
                </td>
                <td className="px-4 py-3 tabular-nums">
                  <Badge variant="sage">{cat.productCount} items</Badge>
                </td>
                <td className="px-4 py-3">
                  <Button
                    type="button"
                    variant={cat.isActive ? "secondary" : "outline"}
                    size="xs"
                    onClick={() => handleToggleActive(cat)}
                  >
                    {cat.isActive ? (
                      <>
                        <Eye className="size-3 text-primary" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-3 text-muted-foreground" />
                        <span>Inactive</span>
                      </>
                    )}
                  </Button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => openEditModal(cat)}
                    >
                      <Edit className="size-3" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="text-heritage-red hover:bg-heritage-red-soft hover:text-heritage-red"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="border border-border bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
            <DialogDescription>
              Configure bilingual labels, sort order, and optional category image.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Bangla Name (বাংলা)" htmlFor="cat-bn" required>
                <Input
                  id="cat-bn"
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="font-bangla"
                  required
                />
              </FormField>

              <FormField label="English Name" htmlFor="cat-en" required>
                <Input
                  id="cat-en"
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!editingCategory) setSlug(slugify(val));
                  }}
                  required
                />
              </FormField>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Slug" htmlFor="cat-slug" required>
                <Input
                  id="cat-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-xs"
                  required
                />
              </FormField>

              <FormField label="Display Order" htmlFor="cat-order" required>
                <Input
                  id="cat-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="tabular-nums"
                  required
                />
              </FormField>
            </div>

            <FormField label="Description" htmlFor="cat-desc">
              <Textarea
                id="cat-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="font-bangla"
              />
            </FormField>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-primary hover:bg-primary hover:text-white">
                <ImagePlus className="size-4" />
                <span>
                  {imageFile ? imageFile.name : "Upload Category Image"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-primary"
                />
                <span>Active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="orange" disabled={saving}>
                <Save className="size-4" />
                <span>{saving ? "Saving..." : "Save Category"}</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
