import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  icon: LucideIcon;
  value: string;
  label: string;
  helper: string;
  tone?: "blue" | "green" | "orange" | "purple" | "cyan";
};

const iconToneClasses = {
  blue: "bg-[var(--accent-subtle)] text-[var(--accent)]",
  green: "bg-[var(--success-subtle)] text-[var(--success)]",
  orange: "bg-[var(--warning-subtle)] text-[var(--warning)]",
  purple: "bg-[var(--surface-subtle)] text-[var(--text-primary)]",
  cyan: "bg-[var(--accent-subtle)] text-[var(--accent)]",
};

const helperToneClasses = {
  blue: "text-[var(--accent)]",
  green: "text-[var(--success)]",
  orange: "text-[var(--warning)]",
  purple: "text-[var(--text-secondary)]",
  cyan: "text-[var(--accent)]",
};

export function StatCard({
  icon: Icon,
  value,
  label,
  helper,
  tone = "blue",
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div
        className={cn(
          "mb-4 flex size-10 items-center justify-center rounded-lg",
          iconToneClasses[tone],
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <p className="font-mono text-3xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
        {label}
      </p>
      <p className={cn("mt-2 text-xs font-medium", helperToneClasses[tone])}>
        {helper}
      </p>
    </Card>
  );
}
