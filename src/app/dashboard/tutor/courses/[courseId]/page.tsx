import { ArrowLeft, BookOpen, Clock3, Edit3, Plus } from "lucide-react";
import Link from "next/link";

import { CourseReviewActions } from "@/components/admin/course-review-actions";
import { LessonActions } from "@/components/tutor/lesson-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VideoEmbedPlayer } from "@/components/video/video-embed-player";
import { requireRole, requireUser } from "@/lib/auth";
import { getCourseDetail } from "@/lib/queries/course.queries";
import { formatStatus } from "@/lib/utils";

export default async function TutorCoursePreviewPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireUser();
  await requireRole(["TUTOR", "ADMIN"]);
  const { courseId } = await params;
  const course = await getCourseDetail(courseId);
  const firstLesson = course.lessons[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={
            user.role === "ADMIN"
              ? "/dashboard/admin/courses"
              : "/dashboard/tutor/courses"
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Kembali ke {user.role === "ADMIN" ? "Course Review" : "My Courses"}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {user.role === "ADMIN" && (
            <CourseReviewActions
              courseId={course.id}
              disabled={course.status !== "WAITING_REVIEW"}
            />
          )}
          <Link
            href={`/dashboard/tutor/courses/${course.id}/edit`}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Edit3 className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Edit Course
          </Link>
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Badge
            variant={
              course.status === "PUBLISHED"
                ? "green"
                : course.status === "WAITING_REVIEW"
                  ? "orange"
                  : course.status === "REJECTED"
                    ? "red"
                    : "slate"
            }
          >
            {formatStatus(course.status)}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {course.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {course.description}
          </p>
          <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)] tabular-nums">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
              <BookOpen
                className="size-4 text-[var(--accent)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {course.lessons.length} materi
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
              <Clock3 className="size-4" strokeWidth={1.75} aria-hidden="true" />
              {course.duration} jam estimasi
            </span>
          </div>
          <div className="pt-2">
            <Link
              href={`/dashboard/tutor/courses/${course.id}/lessons/new`}
              className={buttonVariants()}
            >
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Tambah Materi Baru
            </Link>
          </div>
        </div>

        <Card className="p-5">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Pratinjau Video Pertama
          </p>
          <div className="mt-3">
            <VideoEmbedPlayer
              title={firstLesson?.title ?? course.title}
              embedUrl={firstLesson?.embedUrl ?? null}
            />
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-[var(--text-primary)]">
          Kurikulum Course
        </h2>
        {course.lessons.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {course.lessons.map((lesson) => (
              <Card key={lesson.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                      Bagian {String(lesson.order).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-base font-semibold text-[var(--text-primary)]">
                      {lesson.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {lesson.description}
                    </p>
                  </div>
                  <LessonActions lessonId={lesson.id} courseSlug={course.id} />
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-[var(--border)] pt-3">
                  <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-1 text-xs text-[var(--text-secondary)] tabular-nums">
                    {lesson.duration} menit
                  </span>
                  {lesson.videoUrl ? (
                    <Badge variant="green">Video siap</Badge>
                  ) : (
                    <Badge variant="orange">Tanpa video</Badge>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed p-8 text-center text-sm text-[var(--text-secondary)]">
            Belum ada materi di course ini. Klik &quot;Tambah Materi Baru&quot;
            untuk mulai menyusun silabus.
          </Card>
        )}
      </section>
    </div>
  );
}
