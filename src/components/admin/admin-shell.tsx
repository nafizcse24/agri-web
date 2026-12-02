"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Sparkles,
  Store,
  Ticket,
  Truck,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOutAdminAction } from "@/lib/actions/admin";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, exact: false },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, exact: false },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket, exact: false },
  { href: "/admin/offers", label: "Offer Editor", icon: Sparkles, exact: false },
  { href: "/admin/customers", label: "Customers", icon: Users, exact: false },
  { href: "/admin/settings/store", label: "Store Settings", icon: Store, exact: false },
  { href: "/admin/settings/delivery", label: "Delivery Settings", icon: Truck, exact: false },
];

function AdminSidebarLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Admin Navigation" className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-harvest-orange text-white shadow-xs"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Responsive Dark Green sidebar + White workspace shell for protected /admin pages.
 */
export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-primary/20 bg-forest-bg p-5 text-white lg:flex">
        <div className="space-y-8">
          <div className="border-b border-white/15 pb-4">
            <BrandLogo href="/admin" showTagline variant="inverse" />
          </div>
          <AdminSidebarLinks pathname={pathname} />
        </div>

        <div className="space-y-4 border-t border-white/15 pt-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/90 transition-colors hover:bg-white/10"
          >
            <span>View Storefront</span>
            <ExternalLink className="size-3.5 text-[#FB923C]" />
          </Link>

          <div className="space-y-1 px-1">
            <p className="truncate text-xs font-semibold text-white">
              {adminName}
            </p>
            <p className="truncate text-[11px] text-white/65">{adminEmail}</p>
          </div>

          <form action={signOutAdminAction}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <LogOut className="size-3.5" />
              <span>Sign Out</span>
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-white px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Open admin menu"
                  />
                }
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="border-r border-primary/20 bg-forest-bg p-5 text-white"
              >
                <SheetHeader className="border-b border-white/15 px-0 pb-4">
                  <SheetTitle className="text-left">
                    <BrandLogo href="/admin" showTagline variant="inverse" />
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-5 flex-1">
                  <AdminSidebarLinks
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                <form action={signOutAdminAction} className="pt-4">
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    className="w-full border-white/20 bg-transparent text-white hover:bg-white/10"
                  >
                    <LogOut className="size-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </form>
              </SheetContent>
            </Sheet>
            <span className="text-sm font-semibold text-primary">
              Shikor Admin
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-harvest-orange"
          >
            <span>Store</span>
            <ExternalLink className="size-3.5" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
