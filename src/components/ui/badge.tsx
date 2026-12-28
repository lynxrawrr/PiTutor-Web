import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-[var(--accent-subtle)] text-[var(--accent)]",
        blue: "bg-[var(--accent-subtle)] text-[var(--accent)]",
        green: "bg-[var(--success-subtle)] text-[var(--success)]",
        purple: "bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
        orange: "bg-[var(--warning-subtle)] text-[var(--warning)]",
        red: "bg-[var(--danger-subtle)] text-[var(--danger)]",
        slate: "bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
