import * as React from "react";
import { PackageOpen } from "lucide-react";
import { cn } from "cn";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Consistent empty state pattern for catalogs, search results, cart, and admin tables.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-12 text-center shadow-xs",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full border border-primary/15 bg-secondary text-primary">
        {icon ?? <PackageOpen className="size-5" />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
