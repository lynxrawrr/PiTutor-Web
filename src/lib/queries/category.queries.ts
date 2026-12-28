import { prisma } from "@/lib/prisma";

export type CategoryListItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  courseCount: number;
  quizCount: number;
  createdAt: Date;
  updatedAt: Date;
};

export type ActiveCategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export async function getAllCategories(): Promise<CategoryListItem[]> {
  const [categories, courseGroups, quizCategories] = await Promise.all([
    prisma.courseCategory.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.course.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.quizCategory.findMany({
      select: {
        name: true,
        slug: true,
        _count: {
          select: { quizzes: true },
        },
      },
    }),
  ]);

  const courseCountByName = new Map(
    courseGroups.map((group) => [group.category.toLowerCase(), group._count._all]),
  );

  const quizCountBySlug = new Map<string, number>();
  const quizCountByName = new Map<string, number>();
  for (const qc of quizCategories) {
    quizCountBySlug.set(qc.slug.toLowerCase(), qc._count.quizzes);
    quizCountByName.set(qc.name.toLowerCase(), qc._count.quizzes);
  }

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    isActive: cat.isActive,
    courseCount: courseCountByName.get(cat.name.toLowerCase()) ?? 0,
    quizCount:
      quizCountBySlug.get(cat.slug.toLowerCase()) ??
      quizCountByName.get(cat.name.toLowerCase()) ??
      0,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  }));
}

export async function getActiveCategories(): Promise<ActiveCategoryItem[]> {
  return prisma.courseCategory.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
    },
  });
}

export async function getActiveCategoryNames(): Promise<string[]> {
  const categories = await getActiveCategories();
  return categories.map((cat) => cat.name);
}
