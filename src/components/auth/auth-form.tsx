"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  GraduationCap,
  Loader2,
  LogIn,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SelectableRoleInput } from "@/lib/validations/auth.validation";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
};

const roleOptions: Array<{
  role: SelectableRoleInput;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    role: "LEARNER",
    label: "Learner",
    description: "Belajar course, pesan jadwal mentoring, dan kerjakan bank soal.",
    icon: GraduationCap,
  },
  {
    role: "TUTOR",
    label: "Tutor",
    description: "Susun video course dan buka slot mentoring 1-on-1.",
    icon: Users,
  },
];

const inputClassName =
  "h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<SelectableRoleInput>("LEARNER");
  const [institution, setInstitution] = useState("");
  const [major, setMajor] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isSignUp = mode === "sign-up";
  const rawCallbackUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    rawCallbackUrl?.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/dashboard";

  async function signInWithCredentials(
    nextEmail = email,
    nextPassword = password,
    options?: { toastMessage?: string },
  ) {
    setIsPending(true);
    setMessage(null);

    const response = await signIn("credentials", {
      email: nextEmail,
      password: nextPassword,
      redirect: false,
      callbackUrl,
    });

    setIsPending(false);

    if (response?.error) {
      setMessage("Email atau password tidak sesuai.");
      toast.error("Masuk gagal. Cek email dan password.", { id: "auth-toast" });
      return;
    }

    toast.success(options?.toastMessage ?? "Berhasil masuk.", {
      id: "auth-toast",
    });
    router.replace(callbackUrl);
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSignUp && password !== confirmPassword) {
      setMessage("Konfirmasi password tidak cocok.");
      toast.error("Password tidak sama.", { id: "auth-toast" });
      return;
    }

    if (!isSignUp) {
      await signInWithCredentials();
      return;
    }

    setIsPending(true);
    setMessage(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
        role,
        institution,
        major,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      const msg = payload?.message ?? "Pendaftaran gagal.";
      setIsPending(false);
      setMessage(msg);
      toast.error(msg, { id: "auth-toast" });
      return;
    }

    setIsPending(false);
    await signInWithCredentials(email, password, {
      toastMessage: "Akun berhasil dibuat. Selamat datang di Pitutor.",
    });
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {isSignUp ? "Daftar akun Pitutor" : "Masuk ke akun Anda"}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {isSignUp
            ? "Lengkapi data di bawah untuk memilih peran belajar atau mengajar."
            : "Gunakan email dan password yang sudah terdaftar."}
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {isSignUp ? (
          <div className="space-y-1.5">
            <label
              htmlFor="auth-name"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Nama lengkap
            </label>
            <input
              id="auth-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
              placeholder="Nama lengkap Anda"
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Email
          </label>
          <input
            id="auth-email"
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
            placeholder="email@kampus.ac.id"
          />
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Password
            </label>
            <input
              id="auth-password"
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClassName}
              placeholder="Minimal 6 karakter"
            />
          </div>

          {isSignUp ? (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-confirm-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Konfirmasi password
              </label>
              <input
                id="auth-confirm-password"
                required
                type="password"
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={inputClassName}
                placeholder="Ulangi password"
              />
            </div>
          ) : null}
        </div>

        {isSignUp ? (
          <>
            <fieldset className="space-y-2 pt-1">
              <legend className="text-sm font-medium text-[var(--text-primary)]">
                Peran utama
              </legend>
              <div className="grid gap-2.5">
                {roleOptions.map((option) => {
                  const Icon = option.icon;
                  const isActive = option.role === role;

                  return (
                    <button
                      key={option.role}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setRole(option.role)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors duration-150",
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                          : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]",
                      )}
                    >
                      <div
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-lg",
                          isActive
                            ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                            : "bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
                        )}
                      >
                        <Icon
                          className="size-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-[var(--text-primary)]">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                          {option.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-institution"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Institusi
                </label>
                <input
                  id="auth-institution"
                  value={institution}
                  onChange={(event) => setInstitution(event.target.value)}
                  className={inputClassName}
                  placeholder="Nama kampus"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-major"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Jurusan
                </label>
                <input
                  id="auth-major"
                  value={major}
                  onChange={(event) => setMajor(event.target.value)}
                  className={inputClassName}
                  placeholder="Program studi"
                />
              </div>
            </div>
          </>
        ) : null}

        {message ? (
          <div
            role="alert"
            className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger)]"
          >
            {message}
          </div>
        ) : null}

        <Button
          className="mt-2 w-full"
          size="lg"
          type="submit"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2
              className="size-4 animate-spin"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : isSignUp ? (
            <UserPlus
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <LogIn className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          {isSignUp ? "Buat Akun" : "Masuk ke Dashboard"}
        </Button>
      </form>
    </div>
  );
}
