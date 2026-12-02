import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton matching ProductCard proportions.
 */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-forest-border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
        </div>
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-forest-border/70 pt-3">
          <div className="space-y-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
