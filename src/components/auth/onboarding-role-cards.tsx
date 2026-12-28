"use client";

import { GraduationCap, Users } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { selectRoleAction } from "@/lib/actions/auth.actions";

const roles = [
  {
    label: "Learner",
    role: "LEARNER" as const,
    description: "Belajar course, booking mentoring, dan mengerjakan quiz.",
    icon: GraduationCap,
  },
  {
    label: "Tutor",
    role: "TUTOR" as const,
    description: "Membuat course, mengatur jadwal, dan menerima booking.",
    icon: Users,
  },
];

export function OnboardingRoleCards() {
  const { update } = useSession();
  const router = useRouter();
  const [submittingRole, setSubmittingRole] = useState<string | null>(null);

  async function handleSelectRole(role: "LEARNER" | "TUTOR") {
    if (submittingRole) return;
    setSubmittingRole(role);

    try {
      const result = await selectRoleAction(role);
      await update();
      router.replace(result.redirectTo);
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal menyimpan role.";
      toast.error(message);
      setSubmittingRole(null);
    }
  }

  return (
    <div className="mt-7 grid gap-4 sm:grid-cols-2">
      {roles.map((item) => {
        const Icon = item.icon;
        const isPending = submittingRole === item.role;

        return (
          <button
            key={item.role}
            type="button"
            disabled={Boolean(submittingRole)}
            onClick={() => handleSelectRole(item.role)}
            className="h-full w-full rounded-2xl border border-slate-200 bg-white p-6 text-left transition hover:border-blue-300 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <span className="mt-5 block text-xl font-black text-slate-950">
              {isPending ? `Menyimpan ${item.label}...` : item.label}
            </span>
            <span className="mt-2 block text-sm font-semibold leading-6 text-slate-500">
              {item.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
