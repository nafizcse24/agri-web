import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PolicyPageShellProps {
  titleBn: string;
  titleEn: string;
  subtitle?: string;
  breadcrumbLabel: string;
  children: React.ReactNode;
}

/**
 * Clean, readable container shared across Shikor's informational and policy pages.
 */
export function PolicyPageShell({
  titleBn,
  titleEn,
  subtitle,
  breadcrumbLabel,
  children,
}: PolicyPageShellProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-medium text-foreground">{breadcrumbLabel}</span>
      </nav>

      <header className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-harvest-orange">
          Shikor (শিকড়) · বাংলার ঐতিহ্য, আপনার ঘরে
        </p>
        <h1 className="font-bangla mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {titleBn}
          <span className="font-sans mt-1 block text-base font-medium text-muted-foreground sm:text-lg">
            {titleEn}
          </span>
        </h1>
        {subtitle ? (
          <p className="font-bangla mt-3 text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        ) : null}
      </header>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
