import { Clock, Info } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function TutorPendingPage() {
  const user = await requireUser();

  if (user.role !== "TUTOR") {
    redirect(`/dashboard/${user.role.toLowerCase()}`);
  }

  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId: user.id },
  });

  if (tutor?.verified) {
    redirect("/dashboard/tutor");
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-xl overflow-hidden">
        <div className="border-b border-[var(--border)] bg-[var(--warning-subtle)] px-6 py-8 text-center sm:px-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-xl border border-[var(--warning)]/30 bg-[var(--surface)] text-[var(--warning)]">
            <Clock className="size-7" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Akun Tutor Menunggu Verifikasi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Terima kasih telah mendaftar sebagai Tutor di Pitutor. Admin sedang
            meninjau profil Anda sebelum membuka akses dashboard tutor.
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <Info
              className="mt-0.5 size-4 shrink-0 text-[var(--accent)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p>
              Lengkapi headline dan bio pada halaman Pengaturan Profil agar
              admin lebih mudah memverifikasi kualifikasi mata kuliah Anda.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/settings"
              className={buttonVariants({ className: "flex-1" })}
            >
              Lengkapi Profil
            </Link>
            <Link
              href="/"
              className={buttonVariants({
                variant: "secondary",
                className: "flex-1",
              })}
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
