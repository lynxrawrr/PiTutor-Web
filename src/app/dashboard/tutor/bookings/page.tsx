import { Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getTutorBookings } from "@/lib/queries/mentoring.queries";

const statusVariant = {
  PENDING: "orange",
  ACCEPTED: "blue",
  COMPLETED: "green",
  REJECTED: "red",
  CANCELLED: "slate",
} as const;

export default async function TutorBookingsPage() {
  await requireRole(["TUTOR", "ADMIN"]);
  const bookings = await getTutorBookings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Incoming Booking
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Kelola permintaan mentoring dari learner melalui halaman detail.
        </p>
      </div>

      <Card className="overflow-hidden">
        {bookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Topik</th>
                  <th className="px-5 py-3">Learner</th>
                  <th className="px-5 py-3">Jadwal</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-4 font-semibold text-[var(--text-primary)]">
                      {booking.topic}
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      {booking.learnerName}
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {booking.schedule}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusVariant[booking.status]}>
                        {booking.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/dashboard/tutor/bookings/${booking.id}`}
                        className={buttonVariants({
                          variant: "secondary",
                          size: "sm",
                        })}
                      >
                        Detail & Tindakan
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <Users
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada booking masuk
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Permintaan mentoring dari learner akan muncul di tabel ini.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
