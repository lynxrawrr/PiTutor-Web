import { BookOpen, Eye, Plus } from "lucide-react";
import Link from "next/link";

import { SubmitCourseReviewButton } from "@/components/tutor/submit-course-review-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getTutorCourses } from "@/lib/queries/course.queries";
import { formatStatus } from "@/lib/utils";

export default async function TutorCoursesPage() {
  await requireRole(["TUTOR", "ADMIN"]);
  const courses = await getTutorCourses();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            My Courses
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Kelola course, tambah lesson, pratinjau materi, dan ajukan review
            admin.
          </p>
        </div>
        <Link href="/dashboard/tutor/courses/new" className={buttonVariants()}>
          <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Buat Course
        </Link>
      </div>

      <Card className="overflow-hidden">
        {courses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Lesson</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {course.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {course.category}
                      </p>
                    </td>
                    <td className="px-5 py-4">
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
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {course.lessons.length} lesson
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/tutor/courses/${course.slug}`}
                          className={buttonVariants({
                            variant: "secondary",
                            size: "icon",
                            className: "min-h-10 min-w-10",
                          })}
                          aria-label={`Preview ${course.title}`}
                        >
                          <Eye
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </Link>
                        <Link
                          href={`/dashboard/tutor/courses/${course.slug}/lessons/new`}
                          className={buttonVariants({
                            variant: "secondary",
                            size: "icon",
                            className: "min-h-10 min-w-10",
                          })}
                          aria-label={`Tambah lesson untuk ${course.title}`}
                        >
                          <Plus
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </Link>
                        <SubmitCourseReviewButton
                          courseId={course.id}
                          disabled={course.status === "WAITING_REVIEW"}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <BookOpen
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada course dibuat
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Buat course pertama Anda untuk mulai menambahkan materi video
              embed.
            </p>
            <Link
              href="/dashboard/tutor/courses/new"
              className={buttonVariants({ size: "sm", className: "mt-4" })}
            >
              Buat Course Pertama
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
