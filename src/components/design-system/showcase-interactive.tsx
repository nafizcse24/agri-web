"use client";

import { useState } from "react";
import { ChevronDown, Filter, Plus, SlidersHorizontal } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ErrorState } from "@/components/ui/error-state";
import { ProductCard } from "@/components/products/product-card";
import { SHOWCASE_PRODUCTS } from "@/lib/mock/design-system";

/**
 * Interactive client portion of the temporary Phase 1 design-system showcase.
 */
export function ShowcaseInteractive() {
  const [division, setDivision] = useState<string | null>("dhaka");
  const [sortLabel, setSortLabel] = useState("Newest Arrivals");
  const [cartPreviewCount, setCartPreviewCount] = useState(2);
  const [retryStatus, setRetryStatus] = useState<string | null>(null);

  return (
    <div className="space-y-14">
      {/* Forms, Inputs, Selects, Modals & Dropdowns */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground">
            Forms, Selects, Modals &amp; Dropdowns
          </h2>
          <p className="text-sm text-muted-foreground">
            Accessible focus rings, Bangla + English inputs, and interactive overlays.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <FormField
              label="Customer Name (গ্রাহকের নাম)"
              htmlFor="demo-name"
              required
              helperText="Enter full name for courier slip."
            >
              <Input
                id="demo-name"
                placeholder="e.g. Tariqul Islam / তারিকুল ইসলাম"
                className="font-bangla"
              />
            </FormField>

            <FormField
              label="Division (বিভাগ)"
              htmlFor="demo-division"
              required
            >
              <Select
                value={division}
                onValueChange={(value) => setDivision(value)}
              >
                <SelectTrigger id="demo-division" className="w-full bg-white">
                  <SelectValue placeholder="Select division" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dhaka">Dhaka (ঢাকা)</SelectItem>
                  <SelectItem value="chattogram">Chattogram (চট্টগ্রাম)</SelectItem>
                  <SelectItem value="rajshahi">Rajshahi (রাজশাহী)</SelectItem>
                  <SelectItem value="sylhet">Sylhet (সিলেট)</SelectItem>
                  <SelectItem value="khulna">Khulna (খুলনা)</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              label="Phone Number (Validation Error Preview)"
              htmlFor="demo-phone"
              error="Please enter a valid 11-digit Bangladeshi mobile number (01XXXXXXXXX)."
            >
              <Input
                id="demo-phone"
                defaultValue="01712"
                aria-invalid="true"
                className="tabular-nums"
              />
            </FormField>

            <FormField
              label="Delivery Note"
              htmlFor="demo-note"
            >
              <Textarea
                id="demo-note"
                placeholder="Optional landmark or delivery timing note..."
              />
            </FormField>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-white p-6 shadow-xs">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-foreground">
                Modal &amp; Dropdown Patterns
              </h3>
              <p className="text-sm text-muted-foreground">
                Used for quick product previews, filter menus, and admin confirmations.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Dialog>
                  <DialogTrigger
                    render={<Button type="button" variant="orange" />}
                  >
                    <Plus className="size-4" />
                    <span>Open Modal Preview</span>
                  </DialogTrigger>
                  <DialogContent className="border border-border bg-white">
                    <DialogHeader>
                      <DialogTitle className="font-bangla">
                        Shikor (শিকড়) — Quick Preview
                      </DialogTitle>
                      <DialogDescription>
                        Confirming crisp White surfaces, Dark Green headings, and Orange/Red accents.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border border-border bg-secondary p-4 text-sm text-muted-foreground">
                      <p className="font-bangla font-semibold text-primary">
                        বাংলার ঐতিহ্য, আপনার ঘরে
                      </p>
                      <p className="mt-1">
                        Nationwide Cash on Delivery available across all 64 districts.
                      </p>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="default">
                        Confirm Action
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button type="button" variant="outline" />}
                  >
                    <SlidersHorizontal className="size-4 text-primary" />
                    <span>Sort: {sortLabel}</span>
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-52">
                    <DropdownMenuLabel>Sort Products</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setSortLabel("Newest Arrivals")}>
                      Newest Arrivals
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortLabel("Price: Low to High")}>
                      Price: Low to High
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortLabel("Price: High to Low")}>
                      Price: High to Low
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Interactive Cart Counter Demo</span>
                <span className="inline-flex items-center gap-1 font-semibold text-primary tabular-nums">
                  <Filter className="size-3.5 text-harvest-orange" />
                  Cart Items: {cartPreviewCount}
                </span>
              </div>
              <ErrorState
                title="Sample Error State"
                description={
                  retryStatus ??
                  "Simulated network or loading issue with clear retry recovery."
                }
                onRetry={() =>
                  setRetryStatus("Retry clicked — handler verified cleanly.")
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Cards Preview */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-foreground">
              Product Cards (Demo Showcase)
            </h2>
            <p className="text-sm text-muted-foreground">
              Demonstrating discount badge, low-stock warning, out-of-stock state, and interactive Add to Cart.
            </p>
          </div>
          <span className="rounded-full border border-border bg-white px-3 py-1 tabular-nums text-xs font-semibold text-primary">
            Demo Cart Count: {cartPreviewCount}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={() => setCartPreviewCount((c) => c + 1)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
