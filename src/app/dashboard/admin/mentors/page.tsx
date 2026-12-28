import {
  AdminMentorsTable,
  type AdminMentorRow,
} from "@/components/admin/admin-mentors-table";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminMentorsPage() {
  await requireRole(["ADMIN"]);

  const mentors = await prisma.tutorProfile.findMany({
    where: {
      user: {
        role: "TUTOR",
      },
    },
    include: {
      user: true,
      _count: {
        select: {
          courses: true,
          schedules: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows: AdminMentorRow[] = mentors.map((mentor) => ({
    id: mentor.id,
    name: mentor.user.name,
    email: mentor.user.email,
    avatarUrl: mentor.user.avatarUrl,
    institution: mentor.user.institution,
    major: mentor.user.major,
    headline: mentor.headline ?? "Tutor Pitutor",
    bio: mentor.bio ?? "",
    expertise: mentor.expertise,
    verified: mentor.verified,
    createdAt: mentor.createdAt.toISOString(),
    coursesCount: mentor._count.courses,
    schedulesCount: mentor._count.schedules,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Tutor Verification
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Tinjau detail profil tutor dan verifikasi sebelum tampil di halaman
          publik.
        </p>
      </div>

      <AdminMentorsTable mentors={rows} />
    </div>
  );
}
