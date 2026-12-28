import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm font-medium text-[var(--text-secondary)]">
      <Loader2
        className="size-4 animate-spin text-[var(--accent)]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
