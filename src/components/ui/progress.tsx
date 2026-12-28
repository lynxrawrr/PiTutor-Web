import * as React from "react";

import { cn } from "@/lib/utils";

type ProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  value: number;
};

export function Progress({ value, className, ...props }: ProgressProps) {
  const normalizedValue = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn(
        "h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]",
        className,
      )}
      role="progressbar"
      aria-valuenow={normalizedValue}
      aria-valuemin={0}
      aria-valuemax={100}
      {...props}
    >
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-200 ease-out"
        style={{ width: `${normalizedValue}%` }}
      />
    </div>
  );
}
