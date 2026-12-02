import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton matching CategoryCard proportions.
 */
export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-forest-border bg-card p-5">
      <div className="flex items-start justify-between">
        <Skeleton className="size-12 rounded-xl" />
        <Skeleton className="size-8 rounded-full" />
      </div>
      <div className="mt-5 space-y-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-full" />
      </div>
      <Skeleton className="mt-4 h-3 w-14" />
    </div>
  );
}
