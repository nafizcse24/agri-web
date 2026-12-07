import Link from "next/link";
import { ArrowRight, Sparkles, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_HOMEPAGE_OFFER,
  type HomepageOfferConfig,
} from "@/lib/validations/offer";

interface PromotionalBannerProps {
  offer?: HomepageOfferConfig;
}

/**
 * Dark Green high-contrast promotional banner driven by Admin Offer Editor settings.
 */
export function PromotionalBanner({
  offer = DEFAULT_HOMEPAGE_OFFER,
}: PromotionalBannerProps) {
  if (!offer.isActive) {
    return null;
  }

  const isExternal = /^https?:\/\//i.test(offer.ctaHref);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-forest-bg via-forest-surface to-[#1C573C] p-7 text-white shadow-md sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive" className="gap-1.5">
                <Sparkles className="size-3.5" />
                <span className="font-bangla">{offer.badgeText}</span>
              </Badge>

              {offer.couponCode ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-0.5 font-mono text-xs font-semibold text-[#FB923C]">
                  <Tag className="size-3" />
                  Code: {offer.couponCode}
                </span>
              ) : null}
            </div>

            <h2 className="font-bangla text-2xl font-bold leading-snug text-white sm:text-3xl">
              {offer.title}{" "}
              {offer.highlightText ? (
                <span className="tabular-nums text-[#FB923C]">
                  {offer.highlightText}
                </span>
              ) : null}
            </h2>

            <p className="font-bangla text-sm leading-relaxed text-white/80 sm:text-base">
              {offer.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {isExternal ? (
              <Button
                variant="orange"
                size="lg"
                render={
                  <a
                    href={offer.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                className="font-bangla"
              >
                <span>{offer.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover/button:translate-x-1" />
              </Button>
            ) : (
              <Button
                variant="orange"
                size="lg"
                render={<Link href={offer.ctaHref} />}
                className="font-bangla"
              >
                <span>{offer.ctaLabel}</span>
                <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover/button:translate-x-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
