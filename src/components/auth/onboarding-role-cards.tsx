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
    description:
      "Belajar video course, pesan sesi mentoring 1-on-1, dan kerjakan bank soal.",
    icon: GraduationCap,
  },
  {
    label: "Tutor",
    role: "TUTOR" as const,
    description:
      "Buat silabus course video embed, atur jadwal, dan terima booking learner.",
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
      toast.error(message, { id: "auth-toast" });
      setSubmittingRole(null);
    }
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {roles.map((item) => {
        const Icon = item.icon;
        const isPending = submittingRole === item.role;

        return (
          <button
            key={item.role}
            type="button"
            disabled={Boolean(submittingRole)}
            onClick={() => handleSelectRole(item.role)}
            className="h-full w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)]">
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="mt-4 block text-lg font-semibold text-[var(--text-primary)]">
              {isPending ? `Menyimpan ${item.label}...` : item.label}
            </span>
            <span className="mt-1.5 block text-sm leading-relaxed text-[var(--text-secondary)]">
              {item.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
