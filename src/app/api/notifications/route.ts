import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ data: [] }, { status: 401 });
  }

  const notificationsMap = new Map<string, NotificationItem>();

  if (user.role === "ADMIN") {
    const waitingCourses = await prisma.course.findMany({
      where: { status: "WAITING_REVIEW" },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    for (const c of waitingCourses) {
      const id = `course-review-${c.id}-${c.status}-${c.updatedAt.getTime()}`;
      notificationsMap.set(id, {
        id,
        title: "Course Baru Menunggu Review",
        message: `${c.title} butuh persetujuan Anda.`,
        time: c.updatedAt.toISOString(),
      });
    }
  }

  if (user.role === "TUTOR") {
    const pendingBookings = await prisma.mentoringBooking.findMany({
      where: { tutor: { userId: user.id }, status: "PENDING" },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    for (const b of pendingBookings) {
      const id = `booking-pending-${b.id}-${b.status}-${b.updatedAt.getTime()}`;
      notificationsMap.set(id, {
        id,
        title: "Permintaan Mentoring Baru",
        message: `Seseorang ingin melakukan mentoring topik: ${b.topic}`,
        time: b.updatedAt.toISOString(),
      });
    }
  }

  if (user.role === "LEARNER") {
    const sevenDaysAgo = new Date(Date.now() - SEVEN_DAYS_MS);
    const updatedBookings = await prisma.mentoringBooking.findMany({
      where: {
        learnerId: user.id,
        status: { not: "PENDING" },
        updatedAt: { gte: sevenDaysAgo },
      },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    for (const b of updatedBookings) {
      const id = `booking-status-${b.id}-${b.status}-${b.updatedAt.getTime()}`;
      notificationsMap.set(id, {
        id,
        title: `Status Booking: ${b.status}`,
        message: `Mentoring topik ${b.topic} telah di-${b.status.toLowerCase()}.`,
        time: b.updatedAt.toISOString(),
      });
    }
  }

  return NextResponse.json({
    data: Array.from(notificationsMap.values()),
  });
}
