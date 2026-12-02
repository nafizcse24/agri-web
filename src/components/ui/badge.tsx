import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-primary [a]:hover:bg-forest-bg",
        orange:
          "bg-harvest-orange-soft text-harvest-orange-hover border-harvest-orange/30 [a]:hover:bg-harvest-orange/15",
        sage:
          "bg-[#E8F1EB] text-primary border-primary/20 [a]:hover:bg-[#DCE9E0]",
        success:
          "bg-[#E8F5ED] text-[#14532D] border-[#B7E1C6]",
        warning:
          "bg-harvest-orange-soft text-[#9A3412] border-[#FDBA74]",
        destructive:
          "bg-heritage-red text-white border-heritage-red focus-visible:ring-heritage-red/30",
        outline:
          "border-border bg-white text-foreground [a]:hover:bg-secondary [a]:hover:text-primary",
        ghost:
          "hover:bg-secondary hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
