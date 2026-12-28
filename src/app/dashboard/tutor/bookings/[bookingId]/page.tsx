import { ArrowLeft, CalendarDays, MessageSquare, Target, User } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookingActions } from "@/components/tutor/booking-actions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusVariant: Record<
  string,
  "orange" | "blue" | "red" | "green" | "slate"
> = {
  PENDING: "orange",
  ACCEPTED: "blue",
  REJECTED: "red",
  COMPLETED: "green",
  CANCELLED: "slate",
};

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  await requireRole(["TUTOR", "ADMIN"]);
  const { bookingId } = await params;

  const booking = await prisma.mentoringBooking.findUnique({
    where: { id: bookingId },
    include: {
      learner: true,
      schedule: true,
    },
  });

  if (!booking) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/tutor/bookings"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke Daftar Booking
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={statusVariant[booking.status] ?? "slate"}>
                {booking.status}
              </Badge>
              <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                #{booking.id}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Detail Permintaan Mentoring
            </h1>
          </div>

          <Card className="space-y-6 p-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <User
                    className="size-3.5 text-[var(--accent)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Learner
                </p>
                <p className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                  {booking.learner.name}
                </p>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                  {booking.learner.email}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <CalendarDays
                    className="size-3.5 text-[var(--accent)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Jadwal Sesi
                </p>
                <p className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                  {booking.schedule?.startsAt
                    ? new Date(booking.schedule.startsAt).toLocaleDateString(
                        "id-ID",
                        { dateStyle: "full" },
                      )
                    : "Belum tersedia"}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {booking.schedule?.startsAt
                    ? `${new Date(booking.schedule.startsAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`
                    : "-"}
                </p>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <MessageSquare
                  className="size-3.5 text-[var(--accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Topik Pembahasan
              </p>
              <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                {booking.topic}
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Target
                  className="size-3.5 text-[var(--accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Tujuan Sesi
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {booking.goals || "Tidak ada catatan tambahan dari learner."}
              </p>
            </div>
          </Card>
        </div>

        <aside>
          <Card className="sticky top-20 p-5 sm:p-6">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Tindakan Booking
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Masukkan tautan pertemuan HTTPS (Google Meet/Zoom) saat menerima
              booking.
            </p>
            <div className="mt-5">
              <BookingActions
                bookingId={booking.id}
                status={booking.status}
                initialMeetingUrl={booking.meetingUrl}
              />
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
