import { ArrowLeft, BookOpen, CheckCircle2, Clock3, Star } from "lucide-react";
import Link from "next/link";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { EnrollCourseButton } from "@/components/courses/enroll-course-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getCourseDetail } from "@/lib/queries/course.queries";

const levelLabel = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = await getCourseDetail(courseId);
  const completedCount = course.lessons.filter((l) => l.completed).length;

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard/learner/courses"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke katalog
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{course.category}</Badge>
            <Badge variant="slate">{levelLabel[course.level]}</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {course.title}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
            Disusun oleh {course.tutorName}
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
            {course.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-[var(--text-secondary)] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Star
                className="size-4 fill-[var(--warning)] text-[var(--warning)]"
                aria-hidden="true"
              />
              {course.reviews > 0
                ? `${course.rating.toFixed(1)} (${course.reviews} ulasan)`
                : "Belum ada ulasan"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen
                className="size-4 text-[var(--accent)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {course.lessons.length} modul
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-4" strokeWidth={1.75} aria-hidden="true" />
              {course.duration} jam
            </span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <EnrollCourseButton
              courseId={course.id}
              slug={course.slug}
              enrolled={course.enrolled}
            />
            <Link
              href="/dashboard/learner/mentoring"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              Cari Mentor Pendamping
            </Link>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CourseThumbnail
            title={course.title}
            category={course.category}
            level={levelLabel[course.level]}
            thumbnailUrl={course.thumbnailUrl}
            sizes="(min-width: 1024px) 42vw, 100vw"
            priority
          />
          <div className="p-5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-[var(--text-secondary)]">
                Progres ({completedCount}/{course.lessons.length} lesson)
              </span>
              <span className="font-semibold text-[var(--accent)]">
                {course.progress}%
              </span>
            </div>
            <Progress value={course.progress} className="mt-2.5" />
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">
          Kurikulum Course
        </h2>
        {course.lessons.length > 0 ? (
          <Card className="divide-y divide-[var(--border)] overflow-hidden">
            {course.lessons.map((lesson, index) => (
              <div key={lesson.id} className="flex items-center gap-4 p-4 sm:p-5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    {lesson.title}
                  </h3>
                  {lesson.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {lesson.description}
                    </p>
                  ) : null}
                </div>
                <div className="hidden items-center gap-1.5 text-xs text-[var(--text-secondary)] tabular-nums sm:flex">
                  <Clock3 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {lesson.duration} menit
                </div>
                {lesson.completed ? (
                  <CheckCircle2
                    className="size-5 shrink-0 text-[var(--success)]"
                    strokeWidth={1.75}
                    aria-label="Lesson selesai"
                  />
                ) : null}
              </div>
            ))}
          </Card>
        ) : (
          <Card className="border-dashed p-8 text-center text-sm text-[var(--text-secondary)]">
            Belum ada lesson yang ditambahkan pada course ini.
          </Card>
        )}
      </section>
    </div>
  );
}
