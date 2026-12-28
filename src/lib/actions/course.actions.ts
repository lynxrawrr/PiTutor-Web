"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireRole, type CurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createCourseSchema,
  createLessonSchema,
  enrollCourseSchema,
  type CreateCourseInput,
  type CreateLessonInput,
} from "@/lib/validations/course.validation";
import { createSlug } from "@/lib/utils/slug";
import { detectVideoProvider, getVideoEmbedUrl } from "@/lib/utils/video";

const updateCourseSchema = createCourseSchema.partial().extend({
  courseId: z.string().min(1),
});

const updateLessonSchema = createLessonSchema.partial().extend({
  lessonId: z.string().min(1),
});

const markLessonCompleteSchema = z.object({
  enrollmentId: z.string().min(1),
  lessonId: z.string().min(1),
});

const submitCourseRatingSchema = z.object({
  enrollmentId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().max(2000).optional(),
});

async function assertCourseOwnership(courseId: string, user: CurrentUser) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      category: true,
      tutor: {
        select: { userId: true },
      },
    },
  });

  if (!course) {
    throw new Error("Course tidak ditemukan.");
  }

  if (user.role !== "ADMIN" && course.tutor.userId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk mengubah course ini.");
  }

  return course;
}

async function assertActiveCourseCategory(categoryName: string) {
  const category = await prisma.courseCategory.findFirst({
    where: {
      name: categoryName,
      isActive: true,
    },
    select: { name: true },
  });

  if (!category) {
    throw new Error("Kategori course tidak valid atau sudah dinonaktifkan.");
  }

  return category.name;
}

async function assertLessonOwnership(lessonId: string, user: CurrentUser) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      courseId: true,
      course: {
        select: {
          tutor: {
            select: { userId: true },
          },
        },
      },
    },
  });

  if (!lesson) {
    throw new Error("Lesson tidak ditemukan.");
  }

  if (user.role !== "ADMIN" && lesson.course.tutor.userId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk mengubah lesson ini.");
  }

  return lesson;
}

async function generateUniqueCourseSlug(title: string) {
  const baseSlug = createSlug(title) || "course";
  let candidate = baseSlug;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const existing = await prisma.course.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    candidate = `${baseSlug}-${randomBytes(3).toString("hex")}`;
  }

  return `${baseSlug}-${Date.now()}`;
}

export async function createCourse(input: CreateCourseInput) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const data = createCourseSchema.parse(input);
  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!tutor) {
    throw new Error("Profil tutor belum tersedia.");
  }

  const validCategory = await assertActiveCourseCategory(data.category);
  const slug = await generateUniqueCourseSlug(data.title);

  const course = await prisma.course.create({
    data: {
      tutorId: tutor.id,
      title: data.title,
      slug,
      description: data.description,
      category: validCategory,
      level: data.level,
      thumbnailUrl: data.thumbnailUrl || null,
    },
  });

  revalidatePath("/dashboard/tutor/courses");
  return course;
}

export async function updateCourse(input: z.infer<typeof updateCourseSchema>) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const { courseId, ...data } = updateCourseSchema.parse(input);
  const existingCourse = await assertCourseOwnership(courseId, user);

  if (data.category && data.category !== existingCourse.category) {
    await assertActiveCourseCategory(data.category);
  }

  const course = await prisma.course.update({
    where: { id: courseId },
    data: {
      ...data,
      thumbnailUrl: data.thumbnailUrl || undefined,
    },
  });

  revalidatePath(`/dashboard/tutor/courses/${courseId}`);
  return course;
}

export async function createLesson(courseId: string, input: CreateLessonInput) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const data = createLessonSchema.parse(input);
  await assertCourseOwnership(courseId, user);
  const videoProvider = detectVideoProvider(data.videoUrl);
  const embedUrl = getVideoEmbedUrl(data.videoUrl);

  if (!videoProvider || !embedUrl) {
    throw new Error("Video URL tidak valid.");
  }

  const lesson = await prisma.lesson.create({
    data: {
      courseId,
      title: data.title,
      description: data.description,
      videoUrl: data.videoUrl,
      embedUrl,
      videoProvider,
      moduleUrl: data.moduleUrl || null,
      order: data.order,
      duration: data.duration,
    },
  });

  revalidatePath(`/dashboard/tutor/courses/${courseId}`);
  return lesson;
}

export async function updateLesson(input: z.infer<typeof updateLessonSchema>) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const { lessonId, ...data } = updateLessonSchema.parse(input);
  await assertLessonOwnership(lessonId, user);

  let embedUrl: string | undefined;
  let videoProvider:
    | "YOUTUBE"
    | "VIMEO"
    | "GOOGLE_DRIVE"
    | "CUSTOM_EMBED"
    | undefined;

  if (data.videoUrl) {
    const detectedProvider = detectVideoProvider(data.videoUrl);
    const resolvedEmbedUrl = getVideoEmbedUrl(data.videoUrl);

    if (!detectedProvider || !resolvedEmbedUrl) {
      throw new Error("Video URL tidak valid.");
    }

    videoProvider = detectedProvider;
    embedUrl = resolvedEmbedUrl;
  }

  const lesson = await prisma.lesson.update({
    where: { id: lessonId },
    data: {
      ...data,
      embedUrl,
      videoProvider,
      moduleUrl: data.moduleUrl || undefined,
    },
  });

  revalidatePath(`/dashboard/tutor/courses/${lesson.courseId}`);
  return lesson;
}

export async function deleteLesson(lessonId: string) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  await assertLessonOwnership(lessonId, user);

  const lesson = await prisma.lesson.delete({
    where: { id: lessonId },
  });

  revalidatePath(`/dashboard/tutor/courses/${lesson.courseId}`);
  return lesson;
}


export async function submitCourseForReview(courseId: string) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  await assertCourseOwnership(courseId, user);

  const course = await prisma.course.update({
    where: { id: courseId },
    data: { status: "WAITING_REVIEW", rejectionReason: null },
  });

  revalidatePath("/dashboard/tutor/courses");
  revalidatePath("/dashboard/admin/courses");
  return course;
}

export async function approveCourse(courseId: string, note?: string) {
  const admin = await requireRole(["ADMIN"]);

  const course = await prisma.course.update({
    where: { id: courseId },
    data: {
      status: "PUBLISHED",
      reviewLogs: {
        create: {
          adminId: admin.id,
          status: "PUBLISHED",
          note,
        },
      },
    },
  });

  revalidatePath("/dashboard/admin/courses");
  revalidatePath("/dashboard/learner/courses");
  return course;
}

export async function rejectCourse(courseId: string, reason: string) {
  const admin = await requireRole(["ADMIN"]);

  const course = await prisma.course.update({
    where: { id: courseId },
    data: {
      status: "REJECTED",
      rejectionReason: reason,
      reviewLogs: {
        create: {
          adminId: admin.id,
          status: "REJECTED",
          note: reason,
        },
      },
    },
  });

  revalidatePath("/dashboard/admin/courses");
  revalidatePath("/dashboard/tutor/courses");
  return course;
}

export async function enrollCourse(input: { courseId: string }) {
  const user = await requireRole(["LEARNER"]);
  const data = enrollCourseSchema.parse(input);

  const enrollment = await prisma.enrollment.upsert({
    where: {
      learnerId_courseId: {
        learnerId: user.id,
        courseId: data.courseId,
      },
    },
    update: {},
    create: {
      learnerId: user.id,
      courseId: data.courseId,
    },
  });

  revalidatePath(`/dashboard/learner/courses/${data.courseId}`);
  return enrollment;
}

export async function markLessonComplete(input: {
  enrollmentId: string;
  lessonId: string;
}) {
  const user = await requireRole(["LEARNER"]);
  const data = markLessonCompleteSchema.parse(input);

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: data.enrollmentId },
    select: {
      id: true,
      learnerId: true,
      courseId: true,
    },
  });

  if (!enrollment) {
    throw new Error("Enrollment tidak ditemukan.");
  }

  if (enrollment.learnerId !== user.id) {
    throw new Error("Anda tidak memiliki akses ke enrollment ini.");
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: data.lessonId },
    select: { id: true, courseId: true },
  });

  if (!lesson || lesson.courseId !== enrollment.courseId) {
    throw new Error("Lesson tidak ditemukan pada course ini.");
  }

  await prisma.lessonProgress.upsert({
    where: {
      enrollmentId_lessonId: {
        enrollmentId: data.enrollmentId,
        lessonId: data.lessonId,
      },
    },
    update: {
      completed: true,
      completedAt: new Date(),
    },
    create: {
      enrollmentId: data.enrollmentId,
      lessonId: data.lessonId,
      completed: true,
      completedAt: new Date(),
    },
  });

  return calculateCourseProgress(data.enrollmentId);
}

export async function calculateCourseProgress(enrollmentId: string) {
  const user = await requireRole(["LEARNER", "ADMIN"]);

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      course: { include: { lessons: true } },
      progresses: true,
    },
  });

  if (!enrollment) {
    throw new Error("Enrollment tidak ditemukan.");
  }

  if (user.role !== "ADMIN" && enrollment.learnerId !== user.id) {
    throw new Error("Anda tidak memiliki akses ke enrollment ini.");
  }

  const totalLessons = enrollment.course.lessons.length;
  const completedLessonIds = new Set(
    enrollment.progresses
      .filter((progress) => progress.completed)
      .map((progress) => progress.lessonId),
  );
  const progress =
    totalLessons === 0
      ? 0
      : Math.round((completedLessonIds.size / totalLessons) * 100);

  const updatedEnrollment = await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: {
      progress,
      status: progress === 100 ? "COMPLETED" : "ACTIVE",
      completedAt: progress === 100 ? new Date() : null,
    },
  });

  revalidatePath(`/dashboard/learner/courses/${enrollment.courseId}/learn`);
  return updatedEnrollment;
}

export async function submitCourseRating(input: {
  enrollmentId: string;
  rating: number;
  review?: string;
}) {
  const user = await requireRole(["LEARNER"]);
  const data = submitCourseRatingSchema.parse(input);

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { id: data.enrollmentId },
    select: {
      id: true,
      learnerId: true,
      status: true,
    },
  });

  if (!existingEnrollment) {
    throw new Error("Enrollment tidak ditemukan.");
  }

  if (existingEnrollment.learnerId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk memberi rating pada course ini.");
  }

  if (existingEnrollment.status !== "COMPLETED") {
    throw new Error("Rating hanya dapat diberikan setelah course selesai.");
  }

  const enrollment = await prisma.enrollment.update({
    where: { id: data.enrollmentId },
    data: {
      rating: data.rating,
      review: data.review,
    },
  });

  revalidatePath(`/dashboard/learner/courses/${enrollment.courseId}/learn`);
  revalidatePath(`/dashboard/learner/courses/${enrollment.courseId}`);
  revalidatePath("/dashboard/learner/courses");
  
  return enrollment;
}
