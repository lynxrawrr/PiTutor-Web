import { AlertCircle } from "lucide-react";

import { Card } from "@/components/ui/card";

export function ErrorState({ message }: { message: string }) {
  return (
    <Card
      role="alert"
      className="flex items-center gap-3 border-[var(--danger)]/30 bg-[var(--danger-subtle)] p-4 text-sm font-medium text-[var(--danger)]"
    >
      <AlertCircle className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{message}</span>
    </Card>
  );
}
