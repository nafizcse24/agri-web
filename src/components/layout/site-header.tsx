"use client";

import Link from "next/link";
import { ChevronDown, Search, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { CustomerAuthNav } from "@/components/layout/customer-auth-nav";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { useCart } from "@/components/cart/cart-provider";

interface SiteHeaderProps {
  cartCount?: number;
}

const CATEGORIES = [
  { href: "/category/traditional-food", nameBn: "ঐতিহ্যবাহী খাবার", name: "Traditional Food" },
  { href: "/category/agricultural-products", nameBn: "কৃষি পণ্য", name: "Agricultural Products" },
  { href: "/category/organic-products", nameBn: "অর্গানিক পণ্য", name: "Organic Products" },
  { href: "/category/local-specialties", nameBn: "আঞ্চলিক বিশেষত্ব", name: "Local Specialties" },
  { href: "/category/handicrafts", nameBn: "হস্তশিল্প", name: "Handicrafts" },
  { href: "/category/homemade-products", nameBn: "ঘরোয়া পণ্য", name: "Homemade Products" },
  { href: "/category/other-unique-products", nameBn: "অন্যান্য বিশেষ পণ্য", name: "Other Unique Products" },
];

/**
 * Crisp White storefront navbar with Dark Green navigation and Harvest Orange cart badge.
 */
export function SiteHeader({ cartCount }: SiteHeaderProps) {
  const { totalItems, isHydrated } = useCart();
  const displayCount =
    typeof cartCount === "number" ? cartCount : isHydrated ? totalItems : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <MobileNav />
          <BrandLogo />
        </div>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          <Link
            href="/"
            className="font-bangla rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
          >
            হোম
          </Link>
          <Link
            href="/shop"
            className="font-bangla rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
          >
            শপ
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="font-bangla gap-1 px-3 text-sm font-medium text-foreground"
                />
              }
            >
              <span>ক্যাটাগরি</span>
              <ChevronDown className="size-3.5 text-primary" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Categories · বিভাগসমূহ
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {CATEGORIES.map((cat) => (
                <DropdownMenuItem
                  key={cat.href}
                  render={<Link href={cat.href} className="flex flex-col items-start gap-0.5 py-2" />}
                >
                  <span className="font-bangla text-sm font-medium text-foreground">
                    {cat.nameBn}
                  </span>
                  <span className="text-[11px] text-primary">
                    {cat.name}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/about"
            className="font-bangla rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
          >
            আমাদের গল্প
          </Link>
          <Link
            href="/contact"
            className="font-bangla rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
          >
            যোগাযোগ
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search products"
            className="group inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs font-medium text-foreground transition-all duration-200 hover:border-primary/40 hover:bg-secondary hover:text-primary hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.98]"
          >
            <Search className="size-4 text-primary transition-transform duration-200 motion-safe:group-hover:scale-110" />
            <span className="font-bangla hidden md:inline">খুঁজুন</span>
          </Link>

          <CustomerAuthNav />

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${displayCount} items`}
            className="group relative inline-flex h-9 items-center gap-2 rounded-lg border border-primary/25 bg-primary px-3 text-sm font-medium text-white transition-all duration-200 hover:bg-forest-bg hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.98]"
          >
            <ShoppingBag className="size-4 text-white transition-transform duration-200 motion-safe:group-hover:scale-110" />
            <span className="font-bangla hidden sm:inline">কার্ট</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-harvest-orange px-1.5 py-0.5 tabular-nums text-[11px] font-bold leading-none text-white">
              {displayCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
