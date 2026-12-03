"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { BrandLogo } from "@/components/layout/brand-logo";

const NAV_LINKS = [
  { href: "/", labelBn: "হোম", label: "Home" },
  { href: "/shop", labelBn: "সব পণ্য", label: "Shop All" },
  { href: "/account", labelBn: "আমার অ্যাকাউন্ট / সাইন ইন", label: "Account" },
  { href: "/about", labelBn: "আমাদের গল্প", label: "About Us" },
  { href: "/contact", labelBn: "যোগাযোগ", label: "Contact" },
];

const QUICK_CATEGORIES = [
  { href: "/category/traditional-food", labelBn: "ঐতিহ্যবাহী খাবার", label: "Traditional Food" },
  { href: "/category/agricultural-products", labelBn: "কৃষি পণ্য", label: "Agricultural Products" },
  { href: "/category/organic-products", labelBn: "অর্গানিক পণ্য", label: "Organic Products" },
  { href: "/category/local-specialties", labelBn: "আঞ্চলিক বিশেষত্ব", label: "Local Specialties" },
  { href: "/category/handicrafts", labelBn: "হস্তশিল্প", label: "Handicrafts" },
  { href: "/category/homemade-products", labelBn: "ঘরোয়া পণ্য", label: "Homemade Products" },
  { href: "/category/other-unique-products", labelBn: "অন্যান্য বিশেষ পণ্য", label: "Other Unique Products" },
];

/**
 * White mobile slide-over navigation drawer with Dark Green accents.
 */
export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent side="left" className="border-r border-border bg-white p-0">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="text-left">
            <BrandLogo showTagline />
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
          <Link
            href="/search"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl border border-border bg-secondary/70 px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Search className="size-4 text-primary" />
            <span className="font-bangla">পণ্য খুঁজুন (Search)...</span>
          </Link>

          <nav aria-label="Primary Mobile Navigation" className="space-y-1">
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              মেনু · Navigation
            </p>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                <span className="flex items-baseline gap-2">
                  <span className="font-bangla">{item.labelBn}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </nav>

          <div className="space-y-1 border-t border-border pt-4">
            <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              ক্যাটাগরি · Categories
            </p>
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <span className="flex flex-col">
                  <span className="font-bangla font-medium text-foreground">
                    {cat.labelBn}
                  </span>
                  <span className="text-[11px] text-primary">
                    {cat.label}
                  </span>
                </span>
                <ChevronRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
