"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  acceptBooking,
  completeBooking,
  rejectBooking,
} from "@/lib/actions/mentoring.actions";

export function BookingActions({
  bookingId,
  status,
  initialMeetingUrl = "",
}: {
  bookingId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED" | "CANCELLED";
  initialMeetingUrl?: string | null;
}) {
  const router = useRouter();
  const [meetingUrl, setMeetingUrl] = useState(initialMeetingUrl ?? "");
  const [pendingAction, setPendingAction] = useState<
    "accept" | "reject" | "complete" | null
  >(null);

  async function runAction(action: "accept" | "reject" | "complete") {
    setPendingAction(action);

    try {
      if (action === "accept") {
        if (!meetingUrl.startsWith("https://")) {
          toast.error("Masukkan link meeting yang valid (https://...)");
          return;
        }
        await acceptBooking(bookingId, meetingUrl);
        toast.success("Booking diterima.");
      } else if (action === "reject") {
        await rejectBooking(bookingId, "Jadwal mentor sudah penuh.");
        toast.info("Booking ditolak.");
      } else {
        await completeBooking(bookingId);
        toast.success("Sesi selesai.");
      }

      router.refresh();
    } catch {
      toast.error("Gagal melakukan aksi.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {status === "PENDING" && (
        <div>
          <label
            htmlFor={`meeting-url-${bookingId}`}
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
            Tautan Meeting (HTTPS)
          </label>
          <input
            id={`meeting-url-${bookingId}`}
            type="url"
            placeholder="https://meet.google.com/..."
            className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
          />
        </div>
      )}
      <div className="flex gap-2.5">
        {status === "PENDING" ? (
          <>
            <Button
              variant="secondary"
              disabled={pendingAction !== null}
              onClick={() => runAction("reject")}
              className="flex-1"
            >
              {pendingAction === "reject" ? (
                <Loader2
                  className="size-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              Tolak
            </Button>
            <Button
              disabled={pendingAction !== null}
              onClick={() => runAction("accept")}
              className="flex-1"
            >
              {pendingAction === "accept" ? (
                <Loader2
                  className="size-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              Terima
            </Button>
          </>
        ) : null}

        {status === "ACCEPTED" ? (
          <Button
            className="w-full"
            disabled={pendingAction !== null}
            onClick={() => runAction("complete")}
          >
            {pendingAction === "complete" ? (
              <Loader2
                className="size-4 animate-spin"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            Tandai Sesi Selesai
          </Button>
        ) : null}
      </div>
    </div>
  );
}
