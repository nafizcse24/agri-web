import Link from "next/link";
import { cn } from "cn";

interface BrandLogoProps {
  href?: string;
  showTagline?: boolean;
  variant?: "default" | "inverse";
  className?: string;
}

/**
 * Shikor (শিকড়) primary brand mark supporting both White header ("default")
 * and Dark Green footer ("inverse") surfaces.
 */
export function BrandLogo({
  href = "/",
  showTagline = false,
  variant = "default",
  className,
}: BrandLogoProps) {
  const isInverse = variant === "inverse";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
          isInverse
            ? "border-white/20 bg-white/10 text-[#FB923C] group-hover:border-[#FB923C]/60"
            : "border-primary/20 bg-primary text-white group-hover:bg-forest-bg",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-5"
        >
          <path
            d="M12 3C8.5 6.2 7 9.4 7 12.5C7 15.2 9.2 17.5 12 17.5C14.8 17.5 17 15.2 17 12.5C17 9.4 15.5 6.2 12 3Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 8.5V21M12 17.5C10 17.5 8.5 19 7.5 20.5M12 17.5C14 17.5 15.5 19 16.5 20.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5">
          <span
            className={cn(
              "text-lg font-bold tracking-tight",
              isInverse ? "text-white" : "text-foreground",
            )}
          >
            Shikor
          </span>
          <span
            className={cn(
              "font-bangla text-base font-bold",
              isInverse ? "text-[#FB923C]" : "text-primary",
            )}
          >
            শিকড়
          </span>
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-0.5 text-[11px] tracking-wide",
              isInverse ? "text-white/75" : "text-muted-foreground",
            )}
          >
            Discover Local Treasures
          </span>
        ) : null}
      </span>
    </Link>
  );
}
