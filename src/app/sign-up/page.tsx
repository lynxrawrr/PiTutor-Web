import Image from "next/image";
import { ArrowLeft, BookOpen, CheckCircle2, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { getCurrentUser } from "@/lib/auth";

export default async function SignUpPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.roleSelected ? "/dashboard" : "/onboarding");
  }

  return (
    <main className="min-h-screen w-full bg-[var(--canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
        {/* Left Side: Role Overview */}
        <section className="hidden flex-1 flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] p-12 lg:flex xl:p-16">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Kembali ke beranda
            </Link>
            <ThemeToggle />
          </div>

          <div className="my-12 max-w-md">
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
            <h2 className="mt-8 text-3xl font-bold tracking-tight text-[var(--text-primary)] xl:text-4xl">
              Mulai belajar sebagai Learner atau berbagi materi sebagai Tutor.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Setiap akun terhubung ke dashboard sesuai peran. Pendaftaran Tutor
              akan ditinjau admin terlebih dahulu sebelum membuka kelas.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex items-center gap-3">
                <BookOpen className="size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Learner: akses katalog course, mentoring, dan bank soal</span>
              </li>
              <li className="flex items-center gap-3">
                <Users className="size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Tutor: buat silabus video embed dan atur slot mentoring</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.75} aria-hidden="true" />
                <span>Verifikasi tutor dan review course oleh admin platform</span>
              </li>
            </ul>
          </div>

          <p className="text-xs text-[var(--text-secondary)]">
            {`© ${new Date().getFullYear()} Pitutor`}
          </p>
        </section>

        {/* Right Side: Form */}
        <section className="flex w-full flex-col justify-between bg-[var(--canvas)] p-6 sm:p-12 lg:w-[480px] xl:w-[520px] xl:p-16">
          <div className="flex items-center justify-between lg:hidden">
            <Link
              href="/"
              aria-label="Beranda Pitutor"
              className="inline-flex items-center gap-1.5"
            >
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
            </Link>
            <ThemeToggle />
          </div>

          <div className="mx-auto my-10 w-full max-w-[380px] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 lg:my-auto lg:border-0 lg:bg-transparent lg:p-0">
            <AuthForm mode="sign-up" />

            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              Sudah punya akun?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Masuk ke dashboard
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-[var(--text-secondary)] lg:hidden">
            {`© ${new Date().getFullYear()} Pitutor`}
          </p>
        </section>
      </div>
    </main>
  );
}
