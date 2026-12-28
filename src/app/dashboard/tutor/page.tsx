import { BookOpen, CalendarDays, CheckCircle2, Clock3, Plus } from "lucide-react";
import Link from "next/link";

import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getTutorCourses } from "@/lib/queries/course.queries";
import { getTutorBookings } from "@/lib/queries/mentoring.queries";

const statusVariant = {
  PENDING: "orange",
  ACCEPTED: "blue",
  COMPLETED: "green",
  REJECTED: "red",
  CANCELLED: "slate",
} as const;

export default async function TutorDashboardPage() {
  await requireRole(["TUTOR", "ADMIN"]);
  const [courses, bookings] = await Promise.all([
    getTutorCourses(),
    getTutorBookings(),
  ]);

  const publishedCount = courses.filter(
    (course) => course.status === "PUBLISHED",
  ).length;
  const totalLearners = courses.reduce(
    (acc, curr) => acc + curr.totalEnrollments,
    0,
  );
  const pendingBookingsCount = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Ruang Tutor
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Dashboard Tutor
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Kelola silabus video course, atur slot ketersediaan mentoring, dan
              tanggapi permintaan sesi dari learner.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/tutor/courses/new"
              className={buttonVariants()}
            >
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Buat Course
            </Link>
            <Link
              href="/dashboard/tutor/bookings"
              className={buttonVariants({ variant: "secondary" })}
            >
              Lihat Booking
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          value={String(courses.length)}
          label="Total Course"
          helper="Termasuk draft & review"
        />
        <StatCard
          icon={CheckCircle2}
          value={String(publishedCount)}
          label="Published"
          helper="Tampil di katalog publik"
          tone="green"
        />
        <StatCard
          icon={CalendarDays}
          value={String(totalLearners)}
          label="Total Learner"
          helper="Terdaftar di course Anda"
          tone="cyan"
        />
        <StatCard
          icon={Clock3}
          value={String(pendingBookingsCount)}
          label="Pending Booking"
          helper="Menunggu konfirmasi"
          tone="orange"
        />
      </section>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Aktivitas Booking Terbaru
          </h2>
          <Link
            href="/dashboard/tutor/bookings"
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Semua booking
          </Link>
        </div>

        {bookings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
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
                {bookings.slice(0, 6).map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-3.5 font-medium text-[var(--text-primary)]">
                      {booking.topic}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                      {booking.learnerName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)] tabular-nums">
                      {booking.schedule}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusVariant[booking.status]}>
                        {booking.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/tutor/bookings/${booking.id}`}
                        className="text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
            Belum ada permintaan mentoring masuk. Pastikan slot jadwal Anda
            sudah ditambahkan di menu Schedules.
          </div>
        )}
      </Card>
    </div>
  );
}
