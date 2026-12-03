"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Tag,
  Truck,
  User,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useCart } from "@/components/cart/cart-provider";
import {
  BANGLADESH_DIVISIONS,
  getDistrictsForDivision,
} from "@/lib/constants/bangladesh-locations";
import {
  checkoutFormSchema,
  type CheckoutFormValues,
} from "@/lib/validations/checkout";
import {
  placeCodOrderAction,
  previewCouponAction,
  revalidateCartItemsAction,
} from "@/lib/actions/checkout";
import { formatBDT } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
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
import { EmptyState } from "@/components/ui/empty-state";
import type {
  CartValidationAdjustment,
  StoreDeliveryConfig,
} from "@/types/cart";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, isHydrated, subtotalPoisha, replaceItems, clearCart } =
    useCart();

  const idempotencyKeyRef = useRef<string>("");

  useEffect(() => {
    if (!idempotencyKeyRef.current && typeof crypto !== "undefined") {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
  }, []);

  const [adjustments, setAdjustments] = useState<CartValidationAdjustment[]>(
    [],
  );
  const [deliveryConfig, setDeliveryConfig] = useState<StoreDeliveryConfig>({
    defaultDeliveryChargePoisha: 13000,
    insideDhakaDeliveryChargePoisha: 7000,
    outsideDhakaDeliveryChargePoisha: 13000,
    freeDeliveryThresholdPoisha: null,
  });
  const [revalidated, setRevalidated] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPoisha: number;
    message: string;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema) as Resolver<CheckoutFormValues>,
    defaultValues: {
      customerName: "",
      customerPhone: "",
      division: "Dhaka",
      district: "Dhaka",
      upazila: "",
      deliveryAddress: "",
      customerNote: "",
      couponCode: "",
    },
  });

  const selectedDivision = watch("division");
  const selectedDistrict = watch("district");
  const availableDistricts = useMemo(
    () => getDistrictsForDivision(selectedDivision),
    [selectedDivision],
  );

  useEffect(() => {
    let active = true;
    async function loadSignedInCustomer() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) return;

        setSignedInEmail(user.email ?? "Signed-in User");
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle();

        if (!active) return;
        const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
        const metaName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          "";

        const resolvedName = profile?.full_name || metaName;
        if (resolvedName && !getValues("customerName")) {
          setValue("customerName", resolvedName);
        }
        if (profile?.phone && !getValues("customerPhone")) {
          setValue("customerPhone", profile.phone);
        }
      } catch {
        // Guest checkout fallback
      }
    }
    loadSignedInCustomer();
    return () => {
      active = false;
    };
  }, [getValues, setValue]);

  useEffect(() => {
    if (!isHydrated || revalidated) return;
    let active = true;

    async function revalidate() {
      const payload = items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      const res = await revalidateCartItemsAction(payload);
      if (!active) return;

      setDeliveryConfig(res.deliveryConfig);
      if (payload.length > 0) {
        replaceItems(res.items);
        setAdjustments(res.adjustments);
      }
      setRevalidated(true);
    }

    revalidate();
    return () => {
      active = false;
    };
  }, [isHydrated, revalidated, items, replaceItems]);

  const estimatedDeliveryPoisha = useMemo(() => {
    if (
      deliveryConfig.freeDeliveryThresholdPoisha !== null &&
      subtotalPoisha >= deliveryConfig.freeDeliveryThresholdPoisha
    ) {
      return 0;
    }
    if (selectedDistrict.trim().toLowerCase() === "dhaka") {
      return deliveryConfig.insideDhakaDeliveryChargePoisha;
    }
    return deliveryConfig.outsideDhakaDeliveryChargePoisha;
  }, [deliveryConfig, selectedDistrict, subtotalPoisha]);

  const discountPoisha = appliedCoupon?.discountPoisha ?? 0;
  const grandTotalPoisha =
    Math.max(0, subtotalPoisha - discountPoisha) + estimatedDeliveryPoisha;

  async function handleApplyCoupon() {
    setCouponError(null);
    setCheckingCoupon(true);
    const res = await previewCouponAction(couponInput, subtotalPoisha);
    setCheckingCoupon(false);

    if (!res.ok) {
      setAppliedCoupon(null);
      setValue("couponCode", "");
      setCouponError(res.message);
      return;
    }

    setAppliedCoupon({
      code: res.code,
      discountPoisha: res.discountPoisha,
      message: res.message,
    });
    setValue("couponCode", res.code);
  }

  async function onSubmit(values: CheckoutFormValues) {
    setSubmitError(null);
    if (items.length === 0) {
      setSubmitError("আপনার কার্টটি খালি।");
      return;
    }

    const key = idempotencyKeyRef.current || crypto.randomUUID();
    idempotencyKeyRef.current = key;

    const res = await placeCodOrderAction({
      ...values,
      couponCode: appliedCoupon?.code ?? "",
      idempotencyKey: key,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });

    if (!res.ok) {
      setSubmitError(res.message);
      return;
    }

    clearCart();
    router.push(
      `/order-confirmation/${encodeURIComponent(res.orderNumber)}?token=${encodeURIComponent(res.confirmationToken)}`,
    );
  }

  if (!isHydrated) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="চেকআউটের জন্য কার্টে কোনো পণ্য নেই"
          description="অর্ডার করতে অনুগ্রহ করে আগে শপ থেকে পছন্দের পণ্য কার্টে যোগ করুন।"
          action={
            <Button variant="orange" size="lg" render={<Link href="/shop" />}>
              শপে ফিরে যান · Go to Shop
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2 border-b border-border pb-5">
        <Link
          href="/cart"
          className="font-bangla inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-harvest-orange"
        >
          <ArrowLeft className="size-3.5" />
          <span>কার্টে ফিরে যান · Back to Cart</span>
        </Link>
        <h1 className="font-bangla text-3xl font-bold tracking-tight text-foreground">
          অর্ডার চেকআউট (ক্যাশ অন ডেলিভারি)
        </h1>
        <p className="font-bangla text-sm text-muted-foreground">
          কোনো অ্যাকাউন্ট ছাড়াই গেস্ট হিসেবে অর্ডার করুন অথবা গুগল দিয়ে সাইন ইন করে অর্ডার হিস্ট্রি সেভ রাখুন।
        </p>
        {signedInEmail ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-secondary px-3.5 py-2 text-xs font-medium text-primary">
            <User className="size-3.5 text-harvest-orange" />
            <span>
              Signed in as <strong>{signedInEmail}</strong> — order will appear in My Account
            </span>
          </div>
        ) : (
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-xs text-muted-foreground">
            <User className="size-3.5 text-primary" />
            <span>Want to save order history?</span>
            <Link
              href="/login?next=/checkout"
              className="font-semibold text-harvest-orange hover:underline"
            >
              Sign in with Google →
            </Link>
          </div>
        )}
      </div>

      {adjustments.length > 0 ? (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-harvest-orange/30 bg-harvest-orange-soft px-4 py-3 text-xs text-[#9A3412]"
        >
          {adjustments.map((adj, idx) => (
            <p key={`${adj.productId}-${idx}`} className="font-bangla">
              • {adj.message}
            </p>
          ))}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-8 lg:grid-cols-12"
      >
        {/* Left: Delivery Details & COD Payment */}
        <div className="space-y-6 lg:col-span-7">
          {submitError ? (
            <div
              role="alert"
              className="rounded-xl border border-heritage-red/30 bg-heritage-red-soft px-4 py-3 text-sm font-medium text-heritage-red"
            >
              {submitError}
            </div>
          ) : null}

          <section className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="font-bangla text-lg font-bold text-foreground">
              ১. ডেলিভারি ঠিকানা · Delivery Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="গ্রাহকের নাম · Full Name"
                htmlFor="co-name"
                required
                error={errors.customerName?.message}
              >
                <Input
                  id="co-name"
                  placeholder="আপনার পূর্ণ নাম"
                  className="font-bangla"
                  {...register("customerName")}
                />
              </FormField>

              <FormField
                label="মোবাইল নম্বর · Phone Number"
                htmlFor="co-phone"
                required
                error={errors.customerPhone?.message}
                helperText="১১ ডিজিট: 01XXXXXXXXX"
              >
                <Input
                  id="co-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="017XXXXXXXX"
                  className="tabular-nums"
                  {...register("customerPhone")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField
                label="বিভাগ · Division"
                htmlFor="co-division"
                required
                error={errors.division?.message}
              >
                <Select
                  value={selectedDivision}
                  onValueChange={(val) => {
                    const nextDiv = val ?? "Dhaka";
                    setValue("division", nextDiv, { shouldValidate: true });
                    const districts = getDistrictsForDivision(nextDiv);
                    setValue("district", districts[0] ?? "", {
                      shouldValidate: true,
                    });
                  }}
                >
                  <SelectTrigger id="co-division" className="w-full bg-white">
                    <SelectValue placeholder="বিভাগ নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {BANGLADESH_DIVISIONS.map((div) => (
                      <SelectItem key={div.name} value={div.name}>
                        {div.nameBn} ({div.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField
                label="জেলা · District"
                htmlFor="co-district"
                required
                error={errors.district?.message}
              >
                <Select
                  value={selectedDistrict}
                  onValueChange={(val) =>
                    setValue("district", val ?? "", { shouldValidate: true })
                  }
                >
                  <SelectTrigger id="co-district" className="w-full bg-white">
                    <SelectValue placeholder="জেলা নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDistricts.map((dist) => (
                      <SelectItem key={dist} value={dist}>
                        {dist}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField
                label="উপজেলা / থানা · Upazila"
                htmlFor="co-upazila"
                required
                error={errors.upazila?.message}
              >
                <Input
                  id="co-upazila"
                  placeholder="যেমন: ধানমন্ডি / সাভার"
                  className="font-bangla"
                  {...register("upazila")}
                />
              </FormField>
            </div>

            <FormField
              label="পূর্ণ ডেলিভারি ঠিকানা · Full Delivery Address"
              htmlFor="co-address"
              required
              error={errors.deliveryAddress?.message}
            >
              <Textarea
                id="co-address"
                rows={3}
                placeholder="বাসা/হোল্ডিং নম্বর, রোড, এলাকা বা ল্যান্ডমার্ক লিখুন..."
                className="font-bangla"
                {...register("deliveryAddress")}
              />
            </FormField>

            <FormField
              label="অতিরিক্ত নোট (ঐচ্ছিক) · Customer Note"
              htmlFor="co-note"
              error={errors.customerNote?.message}
            >
              <Input
                id="co-note"
                placeholder="ডেলিভারি সময় বা নির্দেশনা থাকলে লিখুন"
                className="font-bangla"
                {...register("customerNote")}
              />
            </FormField>
          </section>

          {/* Payment Section (COD Only) */}
          <section className="space-y-3 rounded-2xl border border-primary/25 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bangla text-lg font-bold text-foreground">
                ২. পেমেন্ট পদ্ধতি · Payment Method
              </h2>
              <Badge variant="sage">Version 1 COD</Badge>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-primary bg-secondary/70 p-4">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="space-y-1">
                <p className="font-bangla text-sm font-semibold text-foreground">
                  ক্যাশ অন ডেলিভারি (Cash on Delivery)
                </p>
                <p className="font-bangla text-xs leading-relaxed text-muted-foreground">
                  পণ্য হাতে বুঝে পাওয়ার পর ডেলিভারি ম্যানের কাছে নগদ অর্থ পরিশোধ
                  করুন।
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Summary & Coupon */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <h2 className="font-bangla text-lg font-bold text-foreground">
              অর্ডার তালিকা · Order Summary
            </h2>

            <ul className="max-h-64 divide-y divide-border overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bangla truncate font-medium text-foreground">
                      {item.nameBn}
                    </p>
                    <p className="tabular-nums text-xs text-muted-foreground">
                      {item.quantity} × {formatBDT(item.unitPricePoisha)} (
                      {item.unitLabel})
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums font-semibold text-foreground">
                    {formatBDT(item.unitPricePoisha * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Coupon */}
            <div className="space-y-2 border-t border-border pt-4">
              <label
                htmlFor="co-coupon"
                className="font-bangla flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
              >
                <Tag className="size-3.5 text-harvest-orange" />
                <span>কুপন কোড (যদি থাকে) · Promo Code</span>
              </label>
              <div className="flex gap-2">
                <Input
                  id="co-coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="SHIKOR10"
                  className="uppercase"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={checkingCoupon || !couponInput.trim()}
                  onClick={handleApplyCoupon}
                >
                  {checkingCoupon ? "..." : "Apply"}
                </Button>
              </div>
              {couponError ? (
                <p className="text-xs font-medium text-heritage-red">
                  {couponError}
                </p>
              ) : null}
              {appliedCoupon ? (
                <p className="font-bangla text-xs font-medium text-primary">
                  ✓ {appliedCoupon.message}
                </p>
              ) : null}
            </div>

            {/* Totals */}
            <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="font-bangla text-muted-foreground">
                  সাবটোটাল · Subtotal
                </dt>
                <dd className="tabular-nums font-medium">
                  {formatBDT(subtotalPoisha)}
                </dd>
              </div>

              {discountPoisha > 0 ? (
                <div className="flex items-center justify-between text-heritage-red">
                  <dt className="font-bangla">কুপন ছাড় · Discount</dt>
                  <dd className="tabular-nums font-semibold">
                    -{formatBDT(discountPoisha)}
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between">
                <dt className="font-bangla flex items-center gap-1.5 text-muted-foreground">
                  <Truck className="size-3.5 text-harvest-orange" />
                  <span>
                    ডেলিভারি চার্জ (
                    {selectedDistrict === "Dhaka" ? "ঢাকা" : "ঢাকার বাইরে"})
                  </span>
                </dt>
                <dd className="tabular-nums font-medium">
                  {formatBDT(estimatedDeliveryPoisha)}
                </dd>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold">
                <dt className="font-bangla text-foreground">
                  সর্বমোট · Grand Total
                </dt>
                <dd className="tabular-nums text-xl text-primary">
                  {formatBDT(grandTotalPoisha)}
                </dd>
              </div>
            </dl>

            <Button
              type="submit"
              variant="orange"
              size="lg"
              disabled={isSubmitting}
              className="font-bangla w-full text-base"
            >
              {isSubmitting ? (
                <>
                  <Lock className="size-4 animate-pulse" />
                  <span>অর্ডার নিশ্চিত হচ্ছে...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" />
                  <span>অর্ডার কনফার্ম করুন · Place COD Order</span>
                </>
              )}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
