"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireRole, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { selectableRoleSchema } from "@/lib/validations/auth.validation";

const MAX_EXPERTISE_TAGS = 8;
const MAX_EXPERTISE_TAG_LENGTH = 40;

function sanitizeExpertiseTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of tags) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

const expertiseSchema = z
  .array(
    z
      .string()
      .trim()
      .max(
        MAX_EXPERTISE_TAG_LENGTH,
        `Setiap tag keahlian maksimal ${MAX_EXPERTISE_TAG_LENGTH} karakter.`,
      ),
  )
  .transform(sanitizeExpertiseTags)
  .refine((tags) => tags.length <= MAX_EXPERTISE_TAGS, {
    message: `Maksimal ${MAX_EXPERTISE_TAGS} tag keahlian.`,
  });

const updateTutorProfileSchema = z.object({
  headline: z.string().trim().max(120, "Headline maksimal 120 karakter.").optional(),
  bio: z.string().trim().max(1000, "Bio maksimal 1000 karakter.").optional(),
  expertise: expertiseSchema.optional(),
  hourlyRate: z.coerce.number().int().min(0).optional(),
});

const updateAccountSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter."),
  email: z.string().email("Email tidak valid."),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter.")
    .optional()
    .or(z.literal("")),
  headline: z.string().trim().max(120, "Headline maksimal 120 karakter.").optional(),
  bio: z.string().trim().max(1000, "Bio maksimal 1000 karakter.").optional(),
  expertise: expertiseSchema.optional(),
});

export async function updateAccountAction(
  input: z.infer<typeof updateAccountSchema>,
) {
  const user = await requireUser();
  const data = updateAccountSchema.parse(input);

  const updateData: {
    name: string;
    email: string;
    passwordHash?: string;
  } = {
    name: data.name,
    email: data.email,
  };

  if (data.password && data.password.length >= 6) {
    updateData.passwordHash = await hash(data.password, 12);
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: updateData,
    });

    if (user.role === "TUTOR") {
      await tx.tutorProfile.upsert({
        where: { userId: user.id },
        update: {
          headline: data.headline,
          bio: data.bio,
          ...(data.expertise !== undefined ? { expertise: data.expertise } : {}),
        },
        create: {
          userId: user.id,
          headline: data.headline,
          bio: data.bio,
          expertise: data.expertise ?? [],
        },
      });
    }
  });

  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/admin/mentors");
  revalidatePath("/dashboard/learner/mentoring");
  revalidatePath("/mentors");
  revalidatePath("/");
}

const profileSchema = z.object({
  clerkId: z.string().optional(),
  email: z.string().email(),
  name: z.string().min(2),
  avatarUrl: z.string().url().optional(),
  institution: z.string().optional(),
  major: z.string().optional(),
});

export async function createUserProfile(input: z.infer<typeof profileSchema>) {
  const data = profileSchema.parse(input);

  return prisma.user.upsert({
    where: { email: data.email },
    update: data,
    create: {
      ...data,
      roleSelected: false,
    },
  });
}

export async function updateUserRole(
  userId: string,
  role: "LEARNER" | "TUTOR",
) {
  await requireRole(["ADMIN"]);
  const selectedRole = selectableRoleSchema.parse(role);

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      role: selectedRole,
      roleSelected: true,
      learnerProfile:
        selectedRole === "LEARNER"
          ? {
              upsert: {
                update: {},
                create: {
                  goals: "Mulai belajar bersama Pitutor.",
                },
              },
            }
          : undefined,
      tutorProfile:
        selectedRole === "TUTOR"
          ? {
              upsert: {
                update: {},
                create: {
                  headline: "Tutor Pitutor",
                  bio: "Siap berbagi ilmu dengan mahasiswa lain.",
                  expertise: [],
                },
              },
            }
          : undefined,
    },
  });

  revalidatePath("/dashboard/admin/users");
  return user;
}

export async function updateLearnerProfile(input: {
  bio?: string;
  goals?: string;
}) {
  const user = await requireUser();

  return prisma.learnerProfile.upsert({
    where: { userId: user.id },
    update: input,
    create: {
      userId: user.id,
      ...input,
    },
  });
}

export async function updateTutorProfile(
  input: z.input<typeof updateTutorProfileSchema>,
) {
  // Gunakan requireUser() agar tutor yang belum terverifikasi (pending)
  // tetap dapat melengkapi profil, bio, dan keahliannya sebelum direview Admin.
  const user = await requireUser();

  if (user.role !== "TUTOR" && user.role !== "ADMIN") {
    throw new Error("Hanya tutor atau admin yang dapat mengubah profil tutor.");
  }

  const data = updateTutorProfileSchema.parse(input);

  const profile = await prisma.tutorProfile.upsert({
    where: { userId: user.id },
    update: {
      ...(data.headline !== undefined ? { headline: data.headline } : {}),
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.expertise !== undefined ? { expertise: data.expertise } : {}),
      ...(data.hourlyRate !== undefined ? { hourlyRate: data.hourlyRate } : {}),
    },
    create: {
      userId: user.id,
      expertise: data.expertise ?? [],
      headline: data.headline,
      bio: data.bio,
      hourlyRate: data.hourlyRate,
    },
  });

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/tutor/pending");
  revalidatePath("/dashboard/admin/mentors");
  revalidatePath("/dashboard/learner/mentoring");
  revalidatePath("/mentors");
  revalidatePath("/");

  return profile;
}

export async function updateAvatarUrl(url: string) {
  const user = await requireUser();

  await prisma.user.update({
    where: { id: user.id },
    data: { avatarUrl: url },
  });

  revalidatePath("/dashboard", "layout");
}
