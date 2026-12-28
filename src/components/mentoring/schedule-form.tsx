"use client";

import { CalendarPlus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { createMentorSchedule } from "@/lib/actions/mentoring.actions";
import { cn } from "@/lib/utils";

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function ScheduleForm() {
  const router = useRouter();
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsError(false);

    startTransition(async () => {
      try {
        await createMentorSchedule({
          startsAt: new Date(startsAt),
          endsAt: new Date(endsAt),
        });
        setStartsAt("");
        setEndsAt("");
        setMessage("Slot jadwal berhasil ditambahkan.");
        router.refresh();
      } catch (error) {
        setIsError(true);
        setMessage(
          error instanceof Error ? error.message : "Jadwal gagal ditambahkan.",
        );
      }
    });
  }

  return (
    <form
      className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
      onSubmit={handleSubmit}
    >
      <div>
        <label
          htmlFor="schedule-starts-at"
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          Waktu Mulai
        </label>
        <input
          id="schedule-starts-at"
          required
          type="datetime-local"
          value={startsAt}
          onChange={(event) => setStartsAt(event.target.value)}
          className={inputClassName}
        />
      </div>
      <div>
        <label
          htmlFor="schedule-ends-at"
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          Waktu Selesai
        </label>
        <input
          id="schedule-ends-at"
          required
          type="datetime-local"
          value={endsAt}
          onChange={(event) => setEndsAt(event.target.value)}
          className={inputClassName}
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? (
          <Loader2
            className="size-4 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <CalendarPlus
            className="size-4"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        Tambah Jadwal
      </Button>
      {message ? (
        <p
          role={isError ? "alert" : "status"}
          className={cn(
            "rounded-lg border px-3.5 py-2.5 text-xs font-medium md:col-span-3",
            isError
              ? "border-[var(--danger)]/30 bg-[var(--danger-subtle)] text-[var(--danger)]"
              : "border-[var(--success)]/30 bg-[var(--success-subtle)] text-[var(--success)]",
          )}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
