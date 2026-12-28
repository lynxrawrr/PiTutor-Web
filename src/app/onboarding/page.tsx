import { redirect } from "next/navigation";

import { OnboardingRoleCards } from "@/components/auth/onboarding-role-cards";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.roleSelected) {
    redirect(`/dashboard/${user.role.toLowerCase()}`);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-4xl p-8">
        <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-600">
          Onboarding
        </p>
        <h1 className="mt-3 text-3xl font-black text-slate-950">
          Pilih role untuk akun {user.name}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          Role disimpan di database dan dipakai oleh Auth.js session untuk
          membatasi akses dashboard learner, tutor, dan admin.
        </p>

        <OnboardingRoleCards />
      </Card>
    </main>
  );
}
