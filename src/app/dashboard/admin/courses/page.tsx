import { BookOpen } from "lucide-react";
import Link from "next/link";

import { CourseReviewActions } from "@/components/admin/course-review-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getTutorCourses } from "@/lib/queries/course.queries";
import { formatStatus } from "@/lib/utils";

export default async function AdminCoursesPage() {
  await requireRole(["ADMIN"]);
  const courses = await getTutorCourses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Course Review
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Pratinjau course tutor, setujui publikasi, atau tolak pengajuan.
        </p>
      </div>

      <Card className="overflow-hidden">
        {courses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Tutor</th>
                  <th className="px-5 py-3">Lesson</th>
                  <th className="px-5 py-3">Status</th>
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
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      {course.tutorName}
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {course.lessons.length} lesson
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
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/tutor/courses/${course.id}`}
                          className={buttonVariants({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          Preview
                        </Link>
                        <CourseReviewActions
                          courseId={course.id}
                          disabled={course.status !== "WAITING_REVIEW"}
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
              Belum ada course terdaftar
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Course yang diajukan tutor akan muncul di tabel ini.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
