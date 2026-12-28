import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { QuizBuilderForm } from "@/components/admin/quiz-builder-form";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";

export default async function AdminEditQuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  await requireRole(["ADMIN"]);
  const { quizId } = await params;

  const [quiz, categories] = await Promise.all([
    prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        category: true,
        questions: {
          include: {
            options: true,
          },
        },
      },
    }),
    getActiveCategoryNames(),
  ]);

  if (!quiz) {
    notFound();
  }

  const initialQuestions = quiz.questions.map((q) => ({
    prompt: q.prompt,
    explanation: q.explanation ?? "",
    options: q.options.sort((a, b) => a.order - b.order).map((o) => o.text),
    correctIndex: q.options.findIndex((o) => o.isCorrect),
  }));

  const initialData = {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description ?? "",
    categoryName: quiz.category.name,
    categoryDescription: quiz.category.description ?? "",
    timeLimit: quiz.timeLimit ?? 15,
    questions: initialQuestions,
  };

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
          Edit Quiz
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Sesuaikan pertanyaan, pilihan jawaban, atau durasi quiz ini.
        </p>
        <div className="mt-6">
          <QuizBuilderForm initialData={initialData} categories={categories} />
        </div>
      </Card>
    </div>
  );
}
