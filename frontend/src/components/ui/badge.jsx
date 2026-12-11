import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1.5 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px] transition-colors overflow-hidden",
  {
    variants: {
      variant: {
        default: "border-primary/25 bg-primary/10 text-primary [a&]:hover:bg-primary/15",
        secondary: "border-border bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80",
        destructive: "border-destructive/30 bg-destructive/10 text-destructive [a&]:hover:bg-destructive/15",
        outline: "border-border text-muted-foreground bg-transparent [a&]:hover:text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "span"
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
