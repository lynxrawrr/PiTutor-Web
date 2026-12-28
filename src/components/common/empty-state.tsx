import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Card className="border-dashed p-8 text-center">
      <Icon
        className="mx-auto size-8 text-[var(--text-secondary)]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <h2 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
        {title}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
        {description}
      </p>
    </Card>
  );
}
