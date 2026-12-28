"use client";

import { useMachine } from "@xstate/react";
import { CalendarDays, CheckCircle2, Clock3, Loader2, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { bookMentoringSession } from "@/lib/actions/mentoring.actions";
import { mentoringBookingMachine } from "@/lib/machines/mentoring-booking.machine";
import { cn } from "@/lib/utils";
import type { MentorDto } from "@/types/dtos";

const stateLabels: Record<string, string> = {
  viewingMentors: "Pilih Mentor",
  viewingProfile: "Melihat Profil",
  selectingSchedule: "Pilih Jadwal",
  fillingForm: "Isi Detail Sesi",
  submittingBooking: "Mengirim...",
  waitingConfirmation: "Menunggu Konfirmasi",
  scheduled: "Jadwal Dikonfirmasi",
  rejected: "Booking Ditolak",
  completed: "Sesi Selesai",
  reviewed: "Review Terkirim",
};

export function BookingFlow({ mentor }: { mentor: MentorDto }) {
  const [snapshot, send] = useMachine(mentoringBookingMachine);
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);
  const selectedSlotId = snapshot.context.slotId;
  const selectedSlot = mentor.schedules.find(
    (slot) => slot.id === selectedSlotId,
  );
  const durationLabel = selectedSlot
    ? `${selectedSlot.durationMinutes} menit`
    : "Pilih slot";

  function startBooking() {
    send({ type: "SELECT_MENTOR", mentorId: mentor.id });
    send({ type: "VIEW_SCHEDULE" });
  }

  async function submitBooking() {
    if (!selectedSlotId) {
      setError("Pilih jadwal terlebih dahulu.");
      return;
    }

    send({ type: "SUBMIT" });
    setError(null);

    try {
      await bookMentoringSession({
        tutorId: mentor.id,
        scheduleId: selectedSlotId,
        topic,
        goals: "Sesi mentoring dari form Pitutor.",
      });
      send({ type: "SUCCESS" });
      toast.success("Booking berhasil dikirim.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Booking gagal dikirim.";
      setError(message);
      send({ type: "FAILED", error: message });
      toast.error(message);
    }
  }

  return (
    <Card className="flex min-h-[380px] flex-col p-5 md:p-6">
      <div className="flex-1">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Jadwal Sesi Mentoring
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Status:{" "}
              <span className="font-semibold text-[var(--accent)]">
                {stateLabels[String(snapshot.value)] || String(snapshot.value)}
              </span>
            </p>
          </div>
          <Badge className="font-mono tabular-nums">{durationLabel}</Badge>
        </div>

        {snapshot.matches("selectingSchedule") ? (
          mentor.schedules.length > 0 ? (
            <div
              className="mt-5 grid gap-2.5 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Pilihan slot jadwal mentoring"
            >
              {mentor.schedules.map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      send({ type: "SELECT_SLOT", slotId: slot.id })
                    }
                    className={cn(
                      "rounded-lg border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/60 hover:bg-[var(--surface-subtle)]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {slot.day}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-[var(--accent)] tabular-nums">
                        {slot.durationMinutes}m
                      </span>
                    </div>
                    <span className="mt-1 block text-sm font-semibold text-[var(--text-primary)]">
                      {slot.date}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      <Clock3
                        className="size-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      {slot.time}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] p-6 text-center text-sm text-[var(--text-secondary)]">
              Belum ada slot jadwal tersedia dari mentor ini.
            </div>
          )
        ) : null}

        {snapshot.matches("fillingForm") ? (
          <div className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="booking-topic-input"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Topik Mentoring
              </label>
              <input
                id="booking-topic-input"
                value={topic}
                placeholder="Contoh: Diskusi materi Binary Tree atau bug Next.js"
                onChange={(event) => setTopic(event.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </div>

            {selectedSlot && (
              <div className="flex items-center gap-2.5 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-subtle)] px-3.5 py-3 font-mono text-xs font-medium text-[var(--accent)] tabular-nums">
                <CalendarDays
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {selectedSlot.date} · {selectedSlot.time} (
                  {selectedSlot.durationMinutes} menit)
                </span>
              </div>
            )}

            {error ? (
              <div
                role="alert"
                className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger)]"
              >
                {error}
              </div>
            ) : null}
          </div>
        ) : null}

        {snapshot.matches("submittingBooking") ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <Loader2
              className="size-8 animate-spin text-[var(--accent)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-[var(--text-secondary)]">
              Mengirim permintaan booking...
            </p>
          </div>
        ) : null}

        {snapshot.matches("waitingConfirmation") ? (
          <div className="mt-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-subtle)] text-[var(--accent)]">
              <CheckCircle2
                className="size-6"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
              Booking Terkirim
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Mentor akan meninjau permintaan Anda. Pantau status konfirmasi di
              halaman mentoring.
            </p>
          </div>
        ) : null}

        {snapshot.matches("scheduled") ? (
          <div className="mt-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-[var(--success)]/30 bg-[var(--success-subtle)] text-[var(--success)]">
              <CheckCircle2
                className="size-6"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
              Sesi Terjadwal
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Tautan pertemuan tersedia di daftar booking Anda.
            </p>
          </div>
        ) : null}

        {snapshot.matches("completed") || snapshot.matches("reviewed") ? (
          <div className="mt-8 text-center">
            <div className="mb-3 flex justify-center gap-1 text-[var(--warning)]">
              {[1, 2, 3, 4, 5].map((item) => (
                <Star
                  key={item}
                  className="size-5 fill-current"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ))}
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              Review Mentoring
            </h3>
          </div>
        ) : null}
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-5">
        {snapshot.matches("viewingMentors") ||
        snapshot.matches("viewingProfile") ? (
          <Button className="w-full" size="lg" onClick={startBooking}>
            Pilih Jadwal Mentoring
          </Button>
        ) : null}

        {snapshot.matches("selectingSchedule") ? (
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              onClick={() => send({ type: "BACK" })}
            >
              Kembali
            </Button>
            <Button
              disabled={!selectedSlotId}
              onClick={() => send({ type: "PROCEED" })}
            >
              Lanjut
            </Button>
          </div>
        ) : null}

        {snapshot.matches("fillingForm") ? (
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              onClick={() => send({ type: "BACK" })}
            >
              Kembali
            </Button>
            <Button
              disabled={!topic.trim() || !selectedSlotId}
              onClick={submitBooking}
            >
              Konfirmasi Booking
            </Button>
          </div>
        ) : null}

        {snapshot.matches("scheduled") ? (
          <Button
            className="w-full"
            onClick={() => send({ type: "COMPLETE_SESSION" })}
          >
            Tandai Selesai
          </Button>
        ) : null}

        {snapshot.matches("completed") || snapshot.matches("reviewed") ? (
          <Button
            className="w-full"
            onClick={() => send({ type: "GIVE_REVIEW" })}
            disabled={snapshot.matches("reviewed")}
          >
            {snapshot.matches("reviewed") ? "Review Terkirim" : "Kirim Review"}
          </Button>
        ) : null}

        {snapshot.matches("waitingConfirmation") ? (
          <Link
            href="/dashboard/learner/mentoring"
            className={buttonVariants({
              variant: "secondary",
              className: "w-full",
            })}
          >
            Lihat Status Booking
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
