import { Filter, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

type PageToolbarProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterLabel?: string;
  onFilterClick?: () => void;
};

export function PageToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filterLabel = "Filter",
  onFilterClick,
}: PageToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <label className="flex h-11 flex-1 items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 transition-colors focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 sm:min-w-72">
        <Search
          className="size-4 shrink-0 text-[var(--text-secondary)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="sr-only">{searchPlaceholder}</span>
        <input
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/70"
          placeholder={searchPlaceholder}
        />
      </label>
      {onFilterClick ? (
        <Button variant="secondary" onClick={onFilterClick}>
          <Filter className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {filterLabel}
        </Button>
      ) : null}
    </div>
  );
}
