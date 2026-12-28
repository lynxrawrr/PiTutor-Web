"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  label,
  confirmLabel = "Konfirmasi",
  onConfirm,
}: {
  label: string;
  confirmLabel?: string;
  onConfirm?: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-md">
      <p className="text-sm font-semibold text-[var(--text-primary)]">
        Lanjutkan aksi ini?
      </p>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          onClick={() => {
            onConfirm?.();
            setOpen(false);
          }}
        >
          {confirmLabel}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>
          Batal
        </Button>
      </div>
    </div>
  );
}
