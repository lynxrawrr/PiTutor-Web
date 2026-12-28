"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { selectableRoleSchema } from "@/lib/validations/auth.validation";

export async function selectRoleAction(roleInput: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const role = selectableRoleSchema.parse(roleInput);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      role,
      roleSelected: true,
      learnerProfile:
        role === "LEARNER"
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
        role === "TUTOR"
          ? {
              upsert: {
                update: {},
                create: {
                  headline: "Tutor Pitutor",
                  bio: "Siap berbagi ilmu dengan mahasiswa lain.",
                  expertise: [],
                  verified: false, // Ensure tutor is unverified initially
                },
              },
            }
          : undefined,
    },
  });

  return {
    role,
    redirectTo:
      role === "TUTOR"
        ? "/dashboard/tutor/pending"
        : `/dashboard/${role.toLowerCase()}`,
  };
}
