import { ArrowLeft, User } from "lucide-react";
import Link from "next/link";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function SettingsPage() {
  const user = await requireUser();

  const [tutorProfile, suggestedCategories] =
    user.role === "TUTOR"
      ? await Promise.all([
          prisma.tutorProfile.findUnique({
            where: { userId: user.id },
          }),
          getActiveCategoryNames(),
        ])
      : [null, []];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Kembali ke Dashboard
        </Link>

        <h1 className="mt-4 flex items-center gap-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          <User
            className="size-7 text-[var(--accent)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Pengaturan Profil
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Kelola informasi akun Anda di sini. Perubahan langsung diterapkan di
          seluruh dashboard.
        </p>
      </div>

      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          avatarUrl: user.avatarUrl,
          role: user.role,
          headline: tutorProfile?.headline ?? undefined,
          bio: tutorProfile?.bio ?? undefined,
          expertise: tutorProfile?.expertise ?? [],
          verified: tutorProfile?.verified ?? undefined,
        }}
        suggestedCategories={suggestedCategories}
      />
    </div>
  );
}
