import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Leaf } from "lucide-react";
import { cn } from "cn";

export interface CategoryCardItem {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  productCount?: number;
}

interface CategoryCardProps {
  category: CategoryCardItem;
  className?: string;
}

/**
 * Reusable Shikor category card with White surface, Dark Green identity, and Orange hover accent.
 */
export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-xs transition-all duration-250 ease-out hover:border-primary/45 hover:shadow-md motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/15 bg-secondary text-primary transition-transform duration-300 ease-out motion-safe:group-hover:scale-105">
          {category.imageUrl ? (
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <Leaf className="size-5" />
          )}
        </div>

        <span className="flex size-8 items-center justify-center rounded-full border border-border bg-secondary/60 text-muted-foreground transition-all duration-200 group-hover:border-harvest-orange/40 group-hover:bg-harvest-orange-soft group-hover:text-harvest-orange">
          <ArrowUpRight className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
        </span>
      </div>

      <div className="mt-5 space-y-1.5">
        {category.nameBn ? (
          <h3 className="font-bangla text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {category.nameBn}
          </h3>
        ) : null}
        <p
          className={cn(
            "font-medium",
            category.nameBn
              ? "text-xs uppercase tracking-wider text-primary"
              : "text-base text-foreground",
          )}
        >
          {category.name}
        </p>
        {category.description ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {category.description}
          </p>
        ) : null}
      </div>

      {typeof category.productCount === "number" ? (
        <p className="mt-4 tabular-nums text-xs font-medium text-muted-foreground">
          {category.productCount}{" "}
          {category.productCount === 1 ? "item" : "items"}
        </p>
      ) : null}
    </Link>
  );
}
