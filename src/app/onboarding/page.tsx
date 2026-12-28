import Image from "next/image";
import { redirect } from "next/navigation";

import { OnboardingRoleCards } from "@/components/auth/onboarding-role-cards";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.roleSelected) {
    redirect(`/dashboard/${user.role.toLowerCase()}`);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--canvas)] p-6 text-[var(--text-primary)]">
      <div className="mb-6 flex w-full max-w-3xl items-center justify-between">
        <div className="inline-flex items-center gap-1.5">
          <Image
            src="/logo/pitutor.png"
            alt="Pitutor"
            width={32}
            height={32}
            priority
            className="size-8 shrink-0 object-contain"
          />
          <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Pitutor
          </span>
        </div>
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-3xl p-6 sm:p-8">
        <p className="text-sm font-semibold text-[var(--accent)]">Onboarding</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Pilih peran untuk akun {user.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Peran yang Anda pilih menentukan tampilan dashboard serta akses fitur
          di Pitutor.
        </p>

        <OnboardingRoleCards />
      </Card>
    </main>
  );
}
