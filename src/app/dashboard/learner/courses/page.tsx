import { CourseCatalogClient } from "@/components/courses/course-catalog-client";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function CourseCatalogPage() {
  const categories = await getActiveCategoryNames();
  return <CourseCatalogClient categories={categories} />;
}
