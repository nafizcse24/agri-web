"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import {
  storeSettingsSchema,
  type StoreSettingsValues,
} from "@/lib/validations/admin";
import { updateStoreSettingsAction } from "@/lib/actions/admin";
import type { AdminStoreSettings } from "@/lib/services/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

interface AdminSettingsFormProps {
  settings: AdminStoreSettings;
  focusSection?: "all" | "store" | "delivery";
}

/**
 * Shared Store & Delivery Settings form backed by Supabase store_settings.
 */
export function AdminSettingsForm({
  settings,
  focusSection = "all",
}: AdminSettingsFormProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StoreSettingsValues>({
    resolver: zodResolver(storeSettingsSchema) as Resolver<StoreSettingsValues>,
    defaultValues: {
      storeName: settings.storeName,
      storeNameBn: settings.storeNameBn,
      contactPhone: settings.contactPhone,
      contactEmail: settings.contactEmail,
      whatsappNumber: settings.whatsappNumber,
      facebookUrl: settings.facebookUrl,
      instagramUrl: settings.instagramUrl,
      address: settings.address,
      defaultDeliveryChargeBdt: settings.defaultDeliveryChargePoisha / 100,
      insideDhakaDeliveryChargeBdt:
        settings.insideDhakaDeliveryChargePoisha !== null
          ? settings.insideDhakaDeliveryChargePoisha / 100
          : "",
      outsideDhakaDeliveryChargeBdt:
        settings.outsideDhakaDeliveryChargePoisha !== null
          ? settings.outsideDhakaDeliveryChargePoisha / 100
          : "",
      freeDeliveryThresholdBdt:
        settings.freeDeliveryThresholdPoisha !== null
          ? settings.freeDeliveryThresholdPoisha / 100
          : "",
    },
  });

  async function onSubmit(values: StoreSettingsValues) {
    setFeedback(null);
    const res = await updateStoreSettingsAction(settings.id, values);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-heritage-red/30 bg-heritage-red-soft text-heritage-red"
              : "border-primary/25 bg-secondary text-primary"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Store & Contact Info */}
        <section
          className={`space-y-4 rounded-2xl border bg-white p-6 shadow-xs ${
            focusSection === "delivery"
              ? "border-border opacity-95"
              : "border-primary/30"
          }`}
        >
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Store Information &amp; Social Links
            </h2>
            <p className="text-xs text-muted-foreground">
              Contact details and social links shown across the storefront.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Store Name"
              htmlFor="set-store-name"
              required
              error={errors.storeName?.message}
            >
              <Input id="set-store-name" {...register("storeName")} />
            </FormField>

            <FormField
              label="Bangla Store Name"
              htmlFor="set-store-bn"
              required
              error={errors.storeNameBn?.message}
            >
              <Input
                id="set-store-bn"
                className="font-bangla"
                {...register("storeNameBn")}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Contact Phone"
              htmlFor="set-phone"
              error={errors.contactPhone?.message}
            >
              <Input
                id="set-phone"
                placeholder="+880 1XXX-XXXXXX"
                className="tabular-nums"
                {...register("contactPhone")}
              />
            </FormField>

            <FormField
              label="WhatsApp Number"
              htmlFor="set-whatsapp"
              error={errors.whatsappNumber?.message}
              helperText="Country code without + (e.g. 8801XXXXXXXXX)"
            >
              <Input
                id="set-whatsapp"
                placeholder="8801XXXXXXXXX"
                className="tabular-nums"
                {...register("whatsappNumber")}
              />
            </FormField>
          </div>

          <FormField
            label="Contact Email"
            htmlFor="set-email"
            error={errors.contactEmail?.message}
          >
            <Input
              id="set-email"
              type="email"
              placeholder="hello@shikor.bd"
              {...register("contactEmail")}
            />
          </FormField>

          <FormField
            label="Store Address"
            htmlFor="set-address"
            error={errors.address?.message}
          >
            <Textarea id="set-address" rows={2} {...register("address")} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Facebook Page URL"
              htmlFor="set-fb"
              error={errors.facebookUrl?.message}
            >
              <Input
                id="set-fb"
                placeholder="https://facebook.com/shikor"
                {...register("facebookUrl")}
              />
            </FormField>

            <FormField
              label="Instagram URL"
              htmlFor="set-ig"
              error={errors.instagramUrl?.message}
            >
              <Input
                id="set-ig"
                placeholder="https://instagram.com/shikor"
                {...register("instagramUrl")}
              />
            </FormField>
          </div>
        </section>

        {/* Delivery Charges */}
        <section
          className={`space-y-4 rounded-2xl border bg-white p-6 shadow-xs ${
            focusSection === "store"
              ? "border-border opacity-95"
              : "border-primary/30"
          }`}
        >
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Nationwide Delivery Charges (BDT)
            </h2>
            <p className="text-xs text-muted-foreground">
              Stored securely in poisha and applied server-side during checkout.
            </p>
          </div>

          <FormField
            label="Default Delivery Charge (BDT ৳)"
            htmlFor="set-default-delivery"
            required
            error={errors.defaultDeliveryChargeBdt?.message}
          >
            <Input
              id="set-default-delivery"
              type="number"
              step="1"
              min="0"
              className="tabular-nums"
              {...register("defaultDeliveryChargeBdt")}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Inside Dhaka Charge (৳)"
              htmlFor="set-inside-dhaka"
              error={errors.insideDhakaDeliveryChargeBdt?.message}
            >
              <Input
                id="set-inside-dhaka"
                type="number"
                step="1"
                min="0"
                className="tabular-nums"
                {...register("insideDhakaDeliveryChargeBdt")}
              />
            </FormField>

            <FormField
              label="Outside Dhaka Charge (৳)"
              htmlFor="set-outside-dhaka"
              error={errors.outsideDhakaDeliveryChargeBdt?.message}
            >
              <Input
                id="set-outside-dhaka"
                type="number"
                step="1"
                min="0"
                className="tabular-nums"
                {...register("outsideDhakaDeliveryChargeBdt")}
              />
            </FormField>
          </div>

          <FormField
            label="Free Delivery Threshold (BDT ৳)"
            htmlFor="set-free-threshold"
            error={errors.freeDeliveryThresholdBdt?.message}
            helperText="Leave empty to disable free delivery threshold."
          >
            <Input
              id="set-free-threshold"
              type="number"
              step="1"
              min="0"
              placeholder="e.g. 2000"
              className="tabular-nums"
              {...register("freeDeliveryThresholdBdt")}
            />
          </FormField>
        </section>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="orange" size="lg" disabled={isSubmitting}>
          <Save className="size-4" />
          <span>{isSubmitting ? "Saving..." : "Save Settings"}</span>
        </Button>
      </div>
    </form>
  );
}
