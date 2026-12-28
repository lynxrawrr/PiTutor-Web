"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSlug } from "@/lib/utils/slug";
import {
  createCategorySchema,
  toggleCategoryStatusSchema,
  updateCategorySchema,
  type CreateCategoryInput,
  type ToggleCategoryStatusInput,
  type UpdateCategoryInput,
} from "@/lib/validations/category.validation";

function revalidateCategoryPaths() {
  revalidatePath("/dashboard/admin/categories");
  revalidatePath("/dashboard/admin/quizzes");
  revalidatePath("/dashboard/tutor/courses");
  revalidatePath("/dashboard/learner/courses");
  revalidatePath("/courses");
  revalidatePath("/");
}

export async function createCategory(input: CreateCategoryInput) {
  await requireRole(["ADMIN"]);
  const data = createCategorySchema.parse(input);
  const slug = createSlug(data.name);

  if (!slug) {
    throw new Error("Nama kategori tidak valid.");
  }

  const description = data.description?.trim() || null;

  const category = await prisma.$transaction(async (tx) => {
    const existing = await tx.courseCategory.findFirst({
      where: {
        OR: [
          { name: { equals: data.name, mode: "insensitive" } },
          { slug },
        ],
      },
      select: { id: true },
    });

    if (existing) {
      throw new Error("Kategori dengan nama atau slug tersebut sudah ada.");
    }

    const created = await tx.courseCategory.create({
      data: {
        name: data.name,
        slug,
        description,
        isActive: true,
      },
    });

    const existingQuizCat = await tx.quizCategory.findFirst({
      where: {
        OR: [
          { slug },
          { name: { equals: data.name, mode: "insensitive" } },
        ],
      },
      select: { id: true },
    });

    if (existingQuizCat) {
      await tx.quizCategory.update({
        where: { id: existingQuizCat.id },
        data: {
          name: data.name,
          slug,
          description,
        },
      });
    } else {
      await tx.quizCategory.create({
        data: {
          name: data.name,
          slug,
          description,
        },
      });
    }

    return created;
  });

  revalidateCategoryPaths();
  return category;
}

export async function updateCategory(input: UpdateCategoryInput) {
  await requireRole(["ADMIN"]);
  const data = updateCategorySchema.parse(input);
  const slug = createSlug(data.name);

  if (!slug) {
    throw new Error("Nama kategori tidak valid.");
  }

  const description = data.description?.trim() || null;

  const category = await prisma.$transaction(async (tx) => {
    const existing = await tx.courseCategory.findUnique({
      where: { id: data.id },
    });

    if (!existing) {
      throw new Error("Kategori tidak ditemukan.");
    }

    const conflict = await tx.courseCategory.findFirst({
      where: {
        id: { not: data.id },
        OR: [
          { name: { equals: data.name, mode: "insensitive" } },
          { slug },
        ],
      },
      select: { id: true },
    });

    if (conflict) {
      throw new Error("Kategori lain dengan nama atau slug tersebut sudah ada.");
    }

    const updated = await tx.courseCategory.update({
      where: { id: data.id },
      data: {
        name: data.name,
        slug,
        description,
        isActive: data.isActive,
      },
    });

    if (existing.name !== data.name) {
      await tx.course.updateMany({
        where: { category: existing.name },
        data: { category: data.name },
      });
    }

    const matchingQuizCat = await tx.quizCategory.findFirst({
      where: {
        OR: [{ slug: existing.slug }, { name: existing.name }],
      },
      select: { id: true },
    });

    if (matchingQuizCat) {
      const quizConflict = await tx.quizCategory.findFirst({
        where: {
          id: { not: matchingQuizCat.id },
          OR: [
            { name: { equals: data.name, mode: "insensitive" } },
            { slug },
          ],
        },
        select: { id: true },
      });

      if (!quizConflict) {
        await tx.quizCategory.update({
          where: { id: matchingQuizCat.id },
          data: {
            name: data.name,
            slug,
            description,
          },
        });
      }
    } else {
      const quizConflict = await tx.quizCategory.findFirst({
        where: {
          OR: [
            { name: { equals: data.name, mode: "insensitive" } },
            { slug },
          ],
        },
        select: { id: true },
      });

      if (!quizConflict) {
        await tx.quizCategory.create({
          data: {
            name: data.name,
            slug,
            description,
          },
        });
      }
    }

    return updated;
  });

  revalidateCategoryPaths();
  return category;
}

export async function toggleCategoryStatus(input: ToggleCategoryStatusInput) {
  await requireRole(["ADMIN"]);
  const data = toggleCategoryStatusSchema.parse(input);

  const existing = await prisma.courseCategory.findUnique({
    where: { id: data.id },
    select: { id: true },
  });

  if (!existing) {
    throw new Error("Kategori tidak ditemukan.");
  }

  const updated = await prisma.courseCategory.update({
    where: { id: data.id },
    data: { isActive: data.isActive },
  });

  revalidateCategoryPaths();
  return updated;
}

export async function deleteCategory(id: string) {
  await requireRole(["ADMIN"]);

  if (!id || typeof id !== "string") {
    throw new Error("ID kategori tidak valid.");
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.courseCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("Kategori tidak ditemukan.");
    }

    const courseCount = await tx.course.count({
      where: { category: existing.name },
    });

    const matchingQuizCat = await tx.quizCategory.findFirst({
      where: {
        OR: [{ slug: existing.slug }, { name: existing.name }],
      },
      include: {
        _count: { select: { quizzes: true } },
      },
    });

    const quizCount = matchingQuizCat?._count.quizzes ?? 0;

    if (courseCount > 0 || quizCount > 0) {
      throw new Error(
        `Kategori tidak dapat dihapus karena masih digunakan oleh ${courseCount} course dan ${quizCount} kuis. Nonaktifkan kategori saja jika tidak ingin ditampilkan.`,
      );
    }

    await tx.courseCategory.delete({
      where: { id },
    });

    if (matchingQuizCat) {
      await tx.quizCategory.delete({
        where: { id: matchingQuizCat.id },
      });
    }
  });

  revalidateCategoryPaths();
}
