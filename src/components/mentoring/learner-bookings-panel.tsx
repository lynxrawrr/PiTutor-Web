"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageSquareText,
  Star,
} from "lucide-react";
import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBookings } from "@/hooks/use-mentoring";
import { submitMentorReview } from "@/lib/actions/mentoring.actions";
import { cn } from "@/lib/utils";

const statusVariant = {
  PENDING: "orange",
  ACCEPTED: "blue",
  REJECTED: "red",
  COMPLETED: "green",
  CANCELLED: "slate",
} as const;

export function LearnerBookingsPanel() {
  const queryClient = useQueryClient();
  const { data: bookings = [], isLoading } = useBookings();
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [review, setReview] = useState("Sesi mentoringnya jelas dan membantu.");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function sendReview(bookingId: string) {
    setMessage(null);
    setIsError(false);
    startTransition(async () => {
      try {
        await submitMentorReview(bookingId, { rating, review });
        await queryClient.invalidateQueries({
          queryKey: ["mentoring", "bookings"],
        });
        setActiveBookingId(null);
        setMessage("Review berhasil dikirim.");
      } catch (error) {
        setIsError(true);
        setMessage(
          error instanceof Error ? error.message : "Review gagal dikirim.",
        );
      }
    });
  }

  if (isLoading || bookings.length === 0) {
    return null;
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Status Booking Mentoring
          </h2>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Pantau konfirmasi tutor dan kirim ulasan setelah sesi selesai.
          </p>
        </div>
        <Badge className="tabular-nums">
          {bookings.length} booking
        </Badge>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <Badge variant={statusVariant[booking.status]}>
                {booking.status}
              </Badge>
              {booking.durationMinutes ? (
                <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {booking.durationMinutes} menit
                </span>
              ) : null}
            </div>

            <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              {booking.topic}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {booking.mentorName}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
              {booking.schedule}
            </p>

            {booking.meetingUrl ? (
              <a
                href={booking.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Buka tautan meeting
                <ExternalLink
                  className="size-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            ) : null}

            {booking.status === "COMPLETED" && !booking.reviewedAt ? (
              <div className="mt-4 pt-3 border-t border-[var(--border)]">
                {activeBookingId === booking.id ? (
                  <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5">
                    <div>
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        Beri Rating
                      </span>
                      <div
                        className="mt-1.5 flex gap-1"
                        role="radiogroup"
                        aria-label="Rating mentor"
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            role="radio"
                            aria-checked={rating === star}
                            aria-label={`${star} dari 5 bintang`}
                            onClick={() => setRating(star)}
                            className="rounded-md p-1 hover:bg-[var(--surface-subtle)]"
                          >
                            <Star
                              strokeWidth={1.75}
                              className={cn(
                                "size-5",
                                star <= rating
                                  ? "fill-[var(--warning)] text-[var(--warning)]"
                                  : "text-[var(--border)]",
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor={`review-${booking.id}`}
                        className="block text-xs font-semibold text-[var(--text-primary)]"
                      >
                        Ulasan
                      </label>
                      <textarea
                        id={`review-${booking.id}`}
                        value={review}
                        onChange={(event) => setReview(event.target.value)}
                        placeholder="Bagikan pengalaman sesi mentoring..."
                        className="mt-1.5 min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        disabled={isPending}
                        onClick={() => setActiveBookingId(null)}
                      >
                        Batal
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={isPending}
                        onClick={() => sendReview(booking.id)}
                      >
                        {isPending ? (
                          <Loader2
                            className="size-3.5 animate-spin"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        ) : (
                          <CheckCircle2
                            className="size-3.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        )}
                        Kirim
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => setActiveBookingId(booking.id)}
                  >
                    <MessageSquareText
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Beri Review
                  </Button>
                )}
              </div>
            ) : null}

            {booking.reviewedAt ? (
              <p className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                Review terkirim: {booking.rating}/5
              </p>
            ) : null}
          </div>
        ))}
      </div>

      {message ? (
        <p
          role={isError ? "alert" : "status"}
          className={cn(
            "mt-4 rounded-lg border px-3.5 py-2.5 text-xs font-medium",
            isError
              ? "border-[var(--danger)]/30 bg-[var(--danger-subtle)] text-[var(--danger)]"
              : "border-[var(--success)]/30 bg-[var(--success-subtle)] text-[var(--success)]",
          )}
        >
          {message}
        </p>
      ) : null}
    </Card>
  );
}
