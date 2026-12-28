import { TutorCourseForm } from "@/components/tutor/tutor-course-form";
import { requireRole } from "@/lib/auth";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function NewCoursePage() {
  await requireRole(["TUTOR", "ADMIN"]);
  const categories = await getActiveCategoryNames();

  return <TutorCourseForm mode="course" categories={categories} />;
}
