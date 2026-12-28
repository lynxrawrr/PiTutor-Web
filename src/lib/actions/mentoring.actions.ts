"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireRole, type CurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  bookingSchema,
  createScheduleSchema,
  type BookingInput,
  type CreateScheduleInput,
} from "@/lib/validations/mentoring.validation";

const updateScheduleSchema = z
  .object({
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional(),
  })
  .refine(
    (value) =>
      !value.startsAt ||
      !value.endsAt ||
      value.endsAt.getTime() > value.startsAt.getTime(),
    {
      message: "Waktu selesai harus setelah waktu mulai.",
      path: ["endsAt"],
    },
  );

const submitMentorReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().max(2000).optional(),
});

async function assertScheduleOwnership(scheduleId: string, user: CurrentUser) {
  const schedule = await prisma.mentorSchedule.findUnique({
    where: { id: scheduleId },
    select: {
      id: true,
      tutor: {
        select: { userId: true },
      },
    },
  });

  if (!schedule) {
    throw new Error("Jadwal mentoring tidak ditemukan.");
  }

  if (user.role !== "ADMIN" && schedule.tutor.userId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk mengubah jadwal ini.");
  }

  return schedule;
}

async function assertBookingTutorOwnership(
  bookingId: string,
  user: CurrentUser,
) {
  const booking = await prisma.mentoringBooking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      tutor: {
        select: { userId: true },
      },
    },
  });

  if (!booking) {
    throw new Error("Booking mentoring tidak ditemukan.");
  }

  if (user.role !== "ADMIN" && booking.tutor.userId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk mengelola booking ini.");
  }

  return booking;
}

export async function createMentorSchedule(input: CreateScheduleInput) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const data = createScheduleSchema.parse(input);
  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!tutor) {
    throw new Error("Profil tutor belum tersedia.");
  }

  const schedule = await prisma.mentorSchedule.create({
    data: {
      tutorId: tutor.id,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
    },
  });

  revalidatePath("/dashboard/tutor/schedules");
  return schedule;
}

export async function updateMentorSchedule(
  scheduleId: string,
  input: Partial<CreateScheduleInput>,
) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  const data = updateScheduleSchema.parse(input);
  await assertScheduleOwnership(scheduleId, user);

  const schedule = await prisma.mentorSchedule.update({
    where: { id: scheduleId },
    data,
  });

  revalidatePath("/dashboard/tutor/schedules");
  return schedule;
}

export async function bookMentoringSession(input: BookingInput) {
  const user = await requireRole(["LEARNER"]);
  const data = bookingSchema.parse(input);

  const booking = await prisma.$transaction(async (tx) => {
    const claimed = await tx.mentorSchedule.updateMany({
      where: {
        id: data.scheduleId,
        tutorId: data.tutorId,
        isBooked: false,
      },
      data: { isBooked: true },
    });

    if (claimed.count === 0) {
      throw new Error("Jadwal mentoring sudah dibooking atau tidak tersedia.");
    }

    return tx.mentoringBooking.create({
      data: {
        learnerId: user.id,
        tutorId: data.tutorId,
        scheduleId: data.scheduleId,
        topic: data.topic,
        goals: data.goals,
      },
    });
  });

  revalidatePath("/dashboard/learner/mentoring");
  revalidatePath("/dashboard/tutor/bookings");
  revalidatePath("/dashboard/tutor/schedules");
  return booking;
}

export async function acceptBooking(bookingId: string, meetingUrl?: string) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  await assertBookingTutorOwnership(bookingId, user);

  const booking = await prisma.mentoringBooking.update({
    where: { id: bookingId },
    data: {
      status: "ACCEPTED",
      meetingUrl,
    },
  });

  revalidatePath("/dashboard/tutor/bookings");
  return booking;
}

export async function rejectBooking(bookingId: string, reason?: string) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  await assertBookingTutorOwnership(bookingId, user);

  const booking = await prisma.$transaction(async (tx) => {
    const existing = await tx.mentoringBooking.findUnique({
      where: { id: bookingId },
      select: { id: true, status: true, scheduleId: true },
    });

    if (!existing) {
      throw new Error("Booking mentoring tidak ditemukan.");
    }

    if (existing.status !== "PENDING") {
      throw new Error("Hanya booking dengan status PENDING yang dapat ditolak.");
    }

    const updated = await tx.mentoringBooking.update({
      where: { id: bookingId },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
      },
    });

    if (existing.scheduleId) {
      await tx.mentorSchedule.update({
        where: { id: existing.scheduleId },
        data: { isBooked: false },
      });
    }

    return updated;
  });

  revalidatePath("/dashboard/tutor/bookings");
  revalidatePath("/dashboard/tutor/schedules");
  revalidatePath("/dashboard/learner/mentoring");
  return booking;
}

export async function completeBooking(bookingId: string) {
  const user = await requireRole(["TUTOR", "ADMIN"]);
  await assertBookingTutorOwnership(bookingId, user);

  const booking = await prisma.mentoringBooking.update({
    where: { id: bookingId },
    data: { status: "COMPLETED" },
  });

  revalidatePath("/dashboard/tutor/bookings");
  revalidatePath("/dashboard/learner/mentoring");
  return booking;
}

export async function submitMentorReview(
  bookingId: string,
  input: { rating: number; review?: string },
) {
  const user = await requireRole(["LEARNER"]);
  const data = submitMentorReviewSchema.parse(input);

  const existingBooking = await prisma.mentoringBooking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      learnerId: true,
      status: true,
    },
  });

  if (!existingBooking) {
    throw new Error("Booking mentoring tidak ditemukan.");
  }

  if (existingBooking.learnerId !== user.id) {
    throw new Error("Anda tidak memiliki akses untuk memberi review sesi ini.");
  }

  if (existingBooking.status !== "COMPLETED") {
    throw new Error("Review hanya dapat diberikan setelah sesi mentoring selesai.");
  }

  const booking = await prisma.mentoringBooking.update({
    where: { id: bookingId },
    data: {
      rating: data.rating,
      review: data.review,
      reviewedAt: new Date(),
    },
  });

  revalidatePath("/dashboard/learner/mentoring");
  return booking;
}
