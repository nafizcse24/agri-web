"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";
import {
  DEFAULT_HOMEPAGE_OFFER,
  type HomepageOfferConfig,
} from "@/lib/validations/offer";
import { updateHomepageOfferAction } from "@/lib/actions/offer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";

interface ActiveProductOption {
  id: string;
  name: string;
  nameBn: string;
  sku: string;
}

interface AdminOfferEditorProps {
  settingsId: string | null;
  initialOffer: HomepageOfferConfig;
  migrationPending: boolean;
  activeProducts?: ActiveProductOption[];
}

const LINK_PRESETS = [
  { label: "All Products (/shop)", value: "/shop" },
  { label: "Featured / Offers (/shop?sort=featured)", value: "/shop?sort=featured" },
  { label: "Traditional Food (/category/traditional-food)", value: "/category/traditional-food" },
  { label: "Agricultural (/category/agricultural-products)", value: "/category/agricultural-products" },
  { label: "Handicrafts (/category/handicrafts)", value: "/category/handicrafts" },
  { label: "Homemade (/category/homemade-products)", value: "/category/homemade-products" },
  { label: "Local Specialties (/category/local-specialties)", value: "/category/local-specialties" },
];

/**
 * Interactive Homepage Offer Banner & Announcement Bar Editor with live storefront preview.
 */
export function AdminOfferEditor({
  settingsId,
  initialOffer,
  migrationPending,
  activeProducts = [],
}: AdminOfferEditorProps) {
  const router = useRouter();
  const [isActive, setIsActive] = useState(initialOffer.isActive);
  const [heroProductId, setHeroProductId] = useState<string>(
    initialOffer.heroProductId ?? "",
  );
  const [badgeText, setBadgeText] = useState(initialOffer.badgeText);
  const [title, setTitle] = useState(initialOffer.title);
  const [highlightText, setHighlightText] = useState(
    initialOffer.highlightText,
  );
  const [description, setDescription] = useState(initialOffer.description);
  const [couponCode, setCouponCode] = useState(initialOffer.couponCode);
  const [ctaLabel, setCtaLabel] = useState(initialOffer.ctaLabel);
  const [ctaHref, setCtaHref] = useState(initialOffer.ctaHref);
  const [announcementText, setAnnouncementText] = useState(
    initialOffer.announcementText,
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleResetDefaults() {
    setIsActive(DEFAULT_HOMEPAGE_OFFER.isActive);
    setBadgeText(DEFAULT_HOMEPAGE_OFFER.badgeText);
    setTitle(DEFAULT_HOMEPAGE_OFFER.title);
    setHighlightText(DEFAULT_HOMEPAGE_OFFER.highlightText);
    setDescription(DEFAULT_HOMEPAGE_OFFER.description);
    setCouponCode(DEFAULT_HOMEPAGE_OFFER.couponCode);
    setCtaLabel(DEFAULT_HOMEPAGE_OFFER.ctaLabel);
    setCtaHref(DEFAULT_HOMEPAGE_OFFER.ctaHref);
    setAnnouncementText(DEFAULT_HOMEPAGE_OFFER.announcementText);
    setHeroProductId("");
    setFeedback(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const res = await updateHomepageOfferAction(settingsId, {
      isActive,
      badgeText,
      title,
      highlightText,
      description,
      couponCode,
      ctaLabel,
      ctaHref,
      announcementText,
      heroProductId: heroProductId || null,
    });

    setSaving(false);
    setFeedback({
      type: res.ok ? "success" : "error",
      text: res.message,
    });

    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Homepage Offer Editor
          </h1>
          <p className="text-sm text-muted-foreground">
            Customize the promotional offer banner and top announcement bar shown on your storefront home page.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetDefaults}
        >
          <RotateCcw className="mr-2 size-4" />
          Reset to Default Copy
        </Button>
      </div>

      {migrationPending ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-harvest-orange" />
          <div>
            <p className="font-semibold">
              SQL Migration Needed to Persist Edits
            </p>
            <p className="mt-0.5 text-xs">
              Run{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                supabase/migrations/202612020009_phase10_homepage_offer.sql
              </code>{" "}
              in your Supabase SQL Editor before saving custom homepage offers.
            </p>
          </div>
        </div>
      ) : null}

      {feedback ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <XCircle className="size-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      ) : null}

      {/* Live Preview Section */}
      <section className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Live Homepage Preview
          </span>
          <Badge variant={isActive ? "success" : "outline"}>
            {isActive ? (
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3" /> Visible on Homepage
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <EyeOff className="size-3" /> Hidden from Homepage
              </span>
            )}
          </Badge>
        </div>

        {/* Announcement bar preview */}
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="bg-forest-bg px-4 py-2 text-center text-xs text-white">
            <div className="flex items-center justify-center gap-2">
              <Truck className="size-3.5 shrink-0 text-[#FB923C]" />
              <p className="font-bangla tracking-wide text-white/95">
                {announcementText || "Announcement bar text preview..."}
              </p>
            </div>
          </div>

          <div className="bg-background p-4 sm:p-6">
            {isActive ? (
              <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-forest-bg via-forest-surface to-[#1C573C] p-6 text-white shadow-md">
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="max-w-2xl space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="destructive" className="gap-1.5">
                        <Sparkles className="size-3.5" />
                        <span className="font-bangla">
                          {badgeText || "Offer Badge"}
                        </span>
                      </Badge>
                      {couponCode ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#FB923C]">
                          <Tag className="size-3" />
                          Code: {couponCode}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="font-bangla text-xl font-bold leading-snug text-white sm:text-2xl">
                      {title || "Offer headline"}{" "}
                      {highlightText ? (
                        <span className="text-[#FB923C]">{highlightText}</span>
                      ) : null}
                    </h2>
                    <p className="font-bangla text-sm leading-relaxed text-white/80">
                      {description || "Offer description..."}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <span className="font-bangla inline-flex items-center gap-2 rounded-xl bg-harvest-orange px-5 py-2.5 text-sm font-semibold text-white shadow-xs">
                      <span>{ctaLabel || "Explore Offers"}</span>
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-secondary/40 p-6 text-center text-xs text-muted-foreground">
                The promotional banner is currently hidden. Toggle &ldquo;Show
                Offer Banner on Homepage&rdquo; below to publish it.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Editor Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Offer Content &amp; Visibility
            </h2>
            <p className="text-xs text-muted-foreground">
              Supports Bangla + English copy. Pair a coupon code here with a matching code in Coupons.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-primary"
            />
            Show Offer Banner on Homepage
          </label>
        </div>

        <FormField
          label="Most Featured Product (Homepage Hero Spotlight Card)"
          htmlFor="offer-hero-product"
          helperText="Featured right on the top Hero card with its photo, price, and View link. You can also toggle this quickly with the Crown icon in Admin → Products."
        >
          <select
            id="offer-hero-product"
            value={heroProductId}
            onChange={(e) => setHeroProductId(e.target.value)}
            className="font-bangla h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">
              Default Seasonal Harvest Illustration (No product pinned)
            </option>
            {activeProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nameBn} · {p.name} {p.sku ? `(${p.sku})` : ""}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Top Announcement Bar Text"
          htmlFor="offer-announcement"
          helperText="Displayed along the top Dark Green strip across all storefront pages."
        >
          <Input
            id="offer-announcement"
            value={announcementText}
            onChange={(e) => setAnnouncementText(e.target.value)}
            placeholder="সারা বাংলাদেশে ক্যাশ অন ডেলিভারি..."
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Offer Badge Text" htmlFor="offer-badge" required>
            <Input
              id="offer-badge"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="মৌসুমি বিশেষ সংগ্রহ · Seasonal Offer"
              required
            />
          </FormField>

          <FormField
            label="Highlighted Promo Code (Optional)"
            htmlFor="offer-coupon"
            helperText="Create the actual discount rule under Admin → Coupons."
          >
            <Input
              id="offer-coupon"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="e.g. KUSHTIA10"
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Main Headline" htmlFor="offer-title" required>
            <Input
              id="offer-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="কুষ্টিয়ার খাঁটি ঐতিহ্যে বিশেষ ছাড়"
              required
            />
          </FormField>

          <FormField
            label="Orange Highlight Accent (Optional)"
            htmlFor="offer-highlight"
            helperText="Displayed in Harvest Orange right after the headline."
          >
            <Input
              id="offer-highlight"
              value={highlightText}
              onChange={(e) => setHighlightText(e.target.value)}
              placeholder="১০% পর্যন্ত সাশ্রয়"
            />
          </FormField>
        </div>

        <FormField label="Offer Description" htmlFor="offer-desc" required>
          <Textarea
            id="offer-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Button Label (CTA)" htmlFor="offer-cta-label" required>
            <Input
              id="offer-cta-label"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="সংগ্রহ দেখুন · Explore Offers"
              required
            />
          </FormField>

          <FormField
            label="Button Destination URL"
            htmlFor="offer-cta-href"
            helperText="Use a path like /shop or /category/traditional-food"
            required
          >
            <div className="space-y-2">
              <Input
                id="offer-cta-href"
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
                placeholder="/shop"
                required
              />
              <div className="flex flex-wrap gap-1.5">
                {LINK_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setCtaHref(preset.value)}
                    className="rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </FormField>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-harvest-orange text-white hover:bg-harvest-orange-hover"
          >
            <Save className="mr-2 size-4" />
            {saving ? "Saving..." : "Save & Publish Offer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
