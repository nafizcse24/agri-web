import { CalendarClock, Info, Leaf, MapPin, Package } from "lucide-react";
import type { CatalogProduct } from "@/types/catalog";

interface ProductSpecsCardProps {
  product: CatalogProduct;
}

/**
 * Structured display of product origin, weight/unit, ingredients, shelf-life,
 * expiry notes, and storage instructions when applicable.
 */
export function ProductSpecsCard({ product }: ProductSpecsCardProps) {
  const rows = [
    {
      icon: MapPin,
      labelBn: "উৎপত্তি · Origin",
      value: product.originLocation,
    },
    {
      icon: Package,
      labelBn: "ওজন / পরিমাণ · Pack Size",
      value: `${product.weightOrSize} (${product.unitLabel})`,
    },
    product.ingredients
      ? {
          icon: Leaf,
          labelBn: "উপাদান · Ingredients",
          value: product.ingredients,
        }
      : null,
    product.shelfLife || product.expiryInformation
      ? {
          icon: CalendarClock,
          labelBn: "মেয়াদ · Shelf Life & Expiry",
          value: [product.shelfLife, product.expiryInformation]
            .filter(Boolean)
            .join(" — "),
        }
      : null,
    product.storageInstructions
      ? {
          icon: Info,
          labelBn: "সংরক্ষণ নির্দেশনা · Storage",
          value: product.storageInstructions,
        }
      : null,
  ].filter((row): row is NonNullable<typeof row> => Boolean(row));

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-xs">
      <h2 className="font-bangla text-base font-semibold text-foreground">
        পণ্যের বিবরণ ও সংরক্ষণ তথ্য{" "}
        <span className="font-sans text-xs font-normal text-muted-foreground">
          · Specifications
        </span>
      </h2>

      <dl className="mt-4 divide-y divide-border">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.labelBn}
              className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
            >
              <dt className="font-bangla flex items-center gap-2 text-xs font-medium text-primary sm:col-span-4">
                <Icon className="size-3.5 shrink-0 text-harvest-orange" />
                <span>{row.labelBn}</span>
              </dt>
              <dd className="font-bangla text-sm leading-relaxed text-foreground sm:col-span-8">
                {row.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
