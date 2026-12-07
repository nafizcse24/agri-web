import Link from "next/link";
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  buildWhatsAppHref,
  getPublicStoreSettings,
} from "@/lib/services/store-settings";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SHOP_LINKS = [
  { href: "/shop", labelBn: "সব পণ্য", label: "All Products" },
  { href: "/category/traditional-food", labelBn: "ঐতিহ্যবাহী খাবার", label: "Traditional Food" },
  { href: "/category/agricultural-products", labelBn: "কৃষি পণ্য", label: "Agricultural" },
  { href: "/category/organic-products", labelBn: "অর্গানিক পণ্য", label: "Organic" },
  { href: "/category/handicrafts", labelBn: "হস্তশিল্প", label: "Handicrafts" },
];

const POLICY_LINKS = [
  { href: "/about", labelBn: "আমাদের কথা", label: "About" },
  { href: "/contact", labelBn: "যোগাযোগ", label: "Contact" },
  { href: "/faq", labelBn: "জিজ্ঞাসা", label: "FAQ" },
  { href: "/shipping-policy", labelBn: "ডেলিভারি নীতি", label: "Shipping" },
  { href: "/return-policy", labelBn: "রিটার্ন ও রিফান্ড", label: "Returns" },
  { href: "/privacy-policy", labelBn: "গোপনীয়তা নীতি", label: "Privacy" },
  { href: "/terms", labelBn: "শর্তাবলি", label: "Terms" },
];

/**
 * Rich Dark Green storefront footer anchoring Shikor's White-DarkGreen-Orange-Red palette.
 */
export async function SiteFooter() {
  const settings = await getPublicStoreSettings();
  const whatsappHref = buildWhatsAppHref(
    settings.whatsappNumber,
    "আসসালামু আলাইকুম, Shikor (শিকড়) সম্পর্কে জানতে চাই।",
  );
  const cleanPhoneHref =
    settings.contactPhone && !settings.contactPhone.includes("X")
      ? `tel:${settings.contactPhone.replace(/[^\d+]/g, "")}`
      : null;

  return (
    <footer className="mt-auto border-t border-primary/20 bg-forest-bg text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo showTagline variant="inverse" />
            <p className="font-bangla text-sm font-medium text-[#FB923C]">
              বাংলার ঐতিহ্য, আপনার ঘরে
            </p>
            <p className="font-bangla text-sm leading-relaxed text-white/75">
              দেশের বিভিন্ন প্রান্তের খাঁটি কৃষি পণ্য, ঐতিহ্যবাহী খাবার, অর্গানিক
              সংগ্রহ ও গ্রামীণ কারুশিল্প সরাসরি উৎপাদকের কাছ থেকে আপনার দোরগোড়ায়।
            </p>
            {(settings.facebookUrl || settings.instagramUrl || whatsappHref) ? (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:border-[#FB923C] hover:bg-white/15 hover:text-[#FB923C] motion-safe:hover:-translate-y-0.5"
                  >
                    <MessageCircle className="size-3.5" />
                    WhatsApp
                  </a>
                ) : null}
                {settings.facebookUrl ? (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:border-[#FB923C] hover:bg-white/15 hover:text-[#FB923C] motion-safe:hover:-translate-y-0.5"
                  >
                    <FacebookIcon className="size-3.5" />
                    Facebook
                  </a>
                ) : null}
                {settings.instagramUrl ? (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:border-[#FB923C] hover:bg-white/15 hover:text-[#FB923C] motion-safe:hover:-translate-y-0.5"
                  >
                    <InstagramIcon className="size-3.5" />
                    Instagram
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="space-y-3">
            <h3 className="font-bangla text-sm font-semibold text-white">
              শপ ক্যাটাগরি{" "}
              <span className="font-sans text-[11px] font-normal text-white/60">
                · Shop
              </span>
            </h3>
            <ul className="space-y-2.5 text-sm">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-baseline gap-1.5 text-white/80 transition-all duration-150 hover:text-[#FB923C] motion-safe:hover:translate-x-0.5"
                  >
                    <span className="font-bangla">{link.labelBn}</span>
                    <span className="text-[11px] text-white/55">
                      ({link.label})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-bangla text-sm font-semibold text-white">
              তথ্য ও নীতিমালা{" "}
              <span className="font-sans text-[11px] font-normal text-white/60">
                · Policies
              </span>
            </h3>
            <ul className="space-y-2.5 text-sm">
              {POLICY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-baseline gap-1.5 text-white/80 transition-all duration-150 hover:text-[#FB923C] motion-safe:hover:translate-x-0.5"
                  >
                    <span className="font-bangla">{link.labelBn}</span>
                    <span className="text-[11px] text-white/55">
                      ({link.label})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-bangla text-sm font-semibold text-white">
              কাস্টমার সাপোর্ট{" "}
              <span className="font-sans text-[11px] font-normal text-white/60">
                · Support
              </span>
            </h3>
            <div className="space-y-2.5 text-sm text-white/80">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#FB923C]" />
                <span className="font-bangla">{settings.address}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="size-4 shrink-0 text-[#FB923C]" />
                {cleanPhoneHref ? (
                  <a
                    href={cleanPhoneHref}
                    className="transition-colors hover:text-[#FB923C]"
                  >
                    {settings.contactPhone}
                  </a>
                ) : (
                  <span>{settings.contactPhone} (10 AM – 8 PM)</span>
                )}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-[#FB923C]" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="transition-colors hover:text-[#FB923C]"
                >
                  {settings.contactEmail}
                </a>
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 text-xs text-white/80">
              <p className="flex items-center gap-1.5 font-medium text-white">
                <ShieldCheck className="size-4 text-[#FB923C]" />
                <span className="font-bangla">ক্যাশ অন ডেলিভারি (COD)</span>
              </p>
              <p className="font-bangla mt-1 leading-relaxed">
                পণ্য হাতে পেয়ে নিশ্চিন্তে মূল্য পরিশোধ করুন সারা বাংলাদেশের যেকোনো জেলায়।
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row">
          <p>
            © 2026 {settings.storeName}. All rights reserved.
          </p>
          <p className="font-bangla">
            বাংলার ঐতিহ্য, আপনার ঘরে · Discover Local Treasures
          </p>
        </div>
      </div>
    </footer>
  );
}
