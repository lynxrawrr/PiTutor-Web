import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { QuizBuilderForm } from "@/components/admin/quiz-builder-form";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function AdminNewQuizPage() {
  await requireRole(["ADMIN"]);
  const categories = await getActiveCategoryNames();

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/quizzes"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke Daftar Quiz
      </Link>

      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Buat Quiz Baru
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Rancang kategori, paket soal, pilihan jawaban, dan pembahasan kuis.
        </p>
        <div className="mt-6">
          <QuizBuilderForm categories={categories} />
        </div>
      </Card>
    </div>
  );
}
