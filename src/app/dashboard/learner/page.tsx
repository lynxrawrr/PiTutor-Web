import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  PlayCircle,
  Star,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/auth";
import { getCourseList } from "@/lib/queries/course.queries";
import { getLearnerBookings } from "@/lib/queries/mentoring.queries";
import { getLearnerStats } from "@/lib/queries/user.queries";

const levelLabel = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

export default async function LearnerDashboardPage() {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];

  const hour = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }),
  ).getHours();
  let greeting = "Selamat malam";
  if (hour >= 5 && hour < 12) greeting = "Selamat pagi";
  else if (hour >= 12 && hour < 15) greeting = "Selamat siang";
  else if (hour >= 15 && hour < 18) greeting = "Selamat sore";

  const [courses, bookings, stats] = await Promise.all([
    getCourseList(),
    getLearnerBookings(),
    getLearnerStats(user.id),
  ]);

  const learningItems = courses.filter((course) => course.enrolled);
  const visibleLearningItems = (
    learningItems.length > 0 ? learningItems : courses
  ).slice(0, 4);
  const acceptedBookingsCount = bookings.filter(
    (booking) => booking.status === "ACCEPTED",
  ).length;
  const nextBooking =
    bookings.find((booking) => booking.status === "ACCEPTED") ??
    bookings.find((booking) => booking.status === "PENDING") ??
    bookings[0];

  return (
    <div className="space-y-8">
      {/* Clean Workspace Header */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Ruang Belajar
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {greeting}, {firstName}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Anda memiliki{" "}
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {learningItems.length}
              </span>{" "}
              course aktif dan{" "}
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {acceptedBookingsCount}
              </span>{" "}
              jadwal mentoring yang sudah dikonfirmasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={
                learningItems[0]
                  ? `/dashboard/learner/courses/${learningItems[0].slug}/learn`
                  : "/dashboard/learner/courses"
              }
              className={buttonVariants()}
            >
              <PlayCircle
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Lanjutkan Belajar
            </Link>
            <Link
              href="/dashboard/learner/mentoring"
              className={buttonVariants({ variant: "secondary" })}
            >
              Cari Mentor
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Clock3}
          value={String(stats.learningHours)}
          label="Jam Belajar"
          helper="Akumulasi durasi materi"
        />
        <StatCard
          icon={CheckCircle2}
          value={String(stats.completedCourses)}
          label="Course Selesai"
          helper={`Dari ${stats.totalEnrolled} course terdaftar`}
          tone="green"
        />
        <StatCard
          icon={Star}
          value={String(stats.averageScore)}
          label="Skor Rata-rata"
          helper="Evaluasi bank soal"
          tone="orange"
        />
        <StatCard
          icon={TrendingUp}
          value={stats.ranking}
          label="Peringkat"
          helper="Berdasarkan performa kuis"
          tone="purple"
        />
      </section>

      {/* Main Content Grid */}
      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {learningItems.length > 0
                ? "Sedang Dipelajari"
                : "Rekomendasi Course"}
            </h2>
            <Link
              href="/dashboard/learner/courses"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Lihat semua
              <ArrowRight
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </div>

          {visibleLearningItems.length > 0 ? (
            <div className="space-y-3">
              {visibleLearningItems.map((item) => {
                const completedLessons = item.lessons.filter(
                  (lesson) => lesson.completed,
                ).length;

                return (
                  <Card
                    key={item.id}
                    className="grid gap-4 overflow-hidden p-4 sm:grid-cols-[176px_1fr]"
                  >
                    <Link
                      href={`/dashboard/learner/courses/${item.slug}`}
                      className="block overflow-hidden rounded-lg border border-[var(--border)]"
                    >
                      <CourseThumbnail
                        title={item.title}
                        category={item.category}
                        level={levelLabel[item.level]}
                        thumbnailUrl={item.thumbnailUrl}
                        sizes="(min-width: 640px) 176px, 100vw"
                        className="border-b-0"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <Badge>{item.category}</Badge>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock3
                              className="size-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {item.duration} jam
                          </span>
                        </div>
                        <Link
                          href={
                            item.enrolled
                              ? `/dashboard/learner/courses/${item.slug}/learn`
                              : `/dashboard/learner/courses/${item.slug}`
                          }
                          className="mt-2 block"
                        >
                          <h3 className="line-clamp-1 text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]">
                            {item.title}
                          </h3>
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          Tutor: {item.tutorName}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[var(--text-secondary)]">
                            {completedLessons}/{item.lessons.length} lesson selesai
                          </span>
                          <span className="font-semibold text-[var(--accent)]">
                            {item.progress}%
                          </span>
                        </div>
                        <Progress value={item.progress} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-dashed p-8 text-center">
              <BookOpen
                className="mx-auto size-8 text-[var(--text-secondary)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Belum ada course yang diikuti
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Jelajahi katalog untuk mulai belajar materi kuliah pertama Anda.
              </p>
              <Link
                href="/dashboard/learner/courses"
                className={buttonVariants({
                  variant: "secondary",
                  size: "sm",
                  className: "mt-4",
                })}
              >
                Buka Katalog Course
              </Link>
            </Card>
          )}
        </div>

        {/* Upcoming Schedule */}
        <div>
          <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">
            Jadwal Terdekat
          </h2>

          {nextBooking ? (
            <Card className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-subtle)] text-[var(--accent)]">
                  <span className="text-[11px] font-semibold uppercase">
                    {nextBooking.startsAt
                      ? new Intl.DateTimeFormat("id-ID", {
                          month: "short",
                        }).format(nextBooking.startsAt)
                      : "SESI"}
                  </span>
                  <span className="text-lg font-bold leading-none tabular-nums">
                    {nextBooking.startsAt
                      ? new Intl.DateTimeFormat("id-ID", {
                          day: "2-digit",
                        }).format(nextBooking.startsAt)
                      : "--"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <Badge
                    variant={
                      nextBooking.status === "ACCEPTED"
                        ? "green"
                        : nextBooking.status === "PENDING"
                          ? "orange"
                          : "slate"
                    }
                  >
                    {nextBooking.status}
                  </Badge>
                  <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-[var(--text-primary)]">
                    {nextBooking.topic}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
                    {nextBooking.schedule}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    {nextBooking.mentorAvatar ? (
                      <Image
                        className="size-6 rounded-md border border-[var(--border)] object-cover"
                        src={nextBooking.mentorAvatar}
                        alt={nextBooking.mentorName}
                        width={24}
                        height={24}
                      />
                    ) : (
                      <span className="flex size-6 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] text-[11px] font-semibold text-[var(--text-primary)]">
                        {nextBooking.mentorName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="truncate font-medium">
                      {nextBooking.mentorName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
                {nextBooking.meetingUrl ? (
                  <a
                    href={nextBooking.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Gabung Sesi
                    <ArrowUpRight
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <Link
                    href="/dashboard/learner/mentoring"
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Lihat Detail Sesi
                    <ArrowUpRight
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                )}
                <Link
                  href="/dashboard/learner/mentoring"
                  className={buttonVariants({
                    variant: "secondary",
                    className: "w-full",
                  })}
                >
                  Kelola Jadwal
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="border-dashed p-6 text-center">
              <CalendarDays
                className="mx-auto size-8 text-[var(--text-secondary)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Belum ada jadwal mentoring
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Pilih tutor terverifikasi dan pesan slot waktu untuk diskusi
                1-on-1.
              </p>
              <Link
                href="/dashboard/learner/mentoring"
                className={buttonVariants({
                  variant: "secondary",
                  size: "sm",
                  className: "mt-4 w-full",
                })}
              >
                Cari Mentor
              </Link>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
