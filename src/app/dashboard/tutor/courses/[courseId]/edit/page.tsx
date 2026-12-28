import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TutorCourseForm } from "@/components/tutor/tutor-course-form";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  await requireRole(["TUTOR", "ADMIN"]);
  const { courseId } = await params;

  const [course, categories] = await Promise.all([
    prisma.course.findUnique({
      where: { id: courseId },
    }),
    getActiveCategoryNames(),
  ]);

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/dashboard/tutor/courses/${courseId}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke Detail Course
      </Link>

      <TutorCourseForm
        mode="course"
        courseId={courseId}
        initialData={course}
        categories={categories}
      />
    </div>
  );
}
