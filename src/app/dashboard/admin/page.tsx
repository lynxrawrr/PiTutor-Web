import { BookOpen, CircleHelp, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries/admin.queries";

export default async function AdminDashboardPage() {
  await requireRole(["ADMIN"]);
  const overview = await getAdminOverview();

  const waitingCourses = overview.courses.filter(
    (course) => course.status === "WAITING_REVIEW",
  );
  const unverifiedMentors = overview.mentors.filter(
    (mentor) => !mentor.verified,
  );

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Administrasi Platform
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Dashboard Admin
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Pantau pengguna, tinjau course yang diajukan tutor, verifikasi
              profil mentor, dan kelola bank soal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/admin/courses"
              className={buttonVariants()}
            >
              Review Course
            </Link>
            <Link
              href="/dashboard/admin/quizzes"
              className={buttonVariants({ variant: "secondary" })}
            >
              Kelola Quiz
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          value={String(overview.users.length)}
          label="Users"
          helper="Total akun terdaftar"
        />
        <StatCard
          icon={BookOpen}
          value={String(overview.courses.length)}
          label="Courses"
          helper={`${waitingCourses.length} menunggu review`}
          tone="green"
        />
        <StatCard
          icon={ShieldCheck}
          value={String(overview.mentors.length)}
          label="Mentors"
          helper={`${unverifiedMentors.length} perlu verifikasi`}
          tone="purple"
        />
        <StatCard
          icon={CircleHelp}
          value={String(overview.quizzes.length)}
          label="Quiz"
          helper="Paket soal aktif"
          tone="orange"
        />
      </section>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Antrian Review Course
          </h2>
          <Link
            href="/dashboard/admin/courses"
            className="text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            Semua course
          </Link>
        </div>

        {waitingCourses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Tutor</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {waitingCourses.map((course) => (
                  <tr
                    key={course.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-3.5 font-semibold text-[var(--text-primary)]">
                      {course.title}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                      {course.tutorName}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="orange">Waiting Review</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/tutor/courses/${course.id}`}
                        className="text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
            Tidak ada course yang sedang menunggu review saat ini.
          </div>
        )}
      </Card>
    </div>
  );
}
