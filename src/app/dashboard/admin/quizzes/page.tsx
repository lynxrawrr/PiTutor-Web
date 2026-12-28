import { CircleHelp, Plus } from "lucide-react";
import Link from "next/link";

import { QuizActions } from "@/components/admin/quiz-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getQuizList } from "@/lib/queries/quiz.queries";

export default async function AdminQuizzesPage() {
  await requireRole(["ADMIN"]);
  const quizzes = await getQuizList();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Quiz Management
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Kelola kategori, paket soal, pilihan jawaban, dan pembahasan kuis.
          </p>
        </div>
        <Link href="/dashboard/admin/quizzes/new" className={buttonVariants()}>
          <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Buat Quiz Baru
        </Link>
      </div>

      <Card className="overflow-hidden">
        {quizzes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Quiz</th>
                  <th className="px-5 py-3">Kategori</th>
                  <th className="px-5 py-3">Soal</th>
                  <th className="px-5 py-3">Durasi</th>
                  <th className="px-5 py-3">Tingkat</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {quizzes.map((quiz) => (
                  <tr
                    key={quiz.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {quiz.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {quiz.description}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge>{quiz.category}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {quiz.questions.length} soal
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {quiz.timeLimit} menit
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          quiz.difficulty === "Sulit"
                            ? "red"
                            : quiz.difficulty === "Menengah"
                              ? "orange"
                              : "green"
                        }
                      >
                        {quiz.difficulty}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <QuizActions quizId={quiz.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <CircleHelp
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada quiz dibuat
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Buat paket soal pertama untuk mulai mengisi bank soal mahasiswa.
            </p>
            <Link
              href="/dashboard/admin/quizzes/new"
              className={buttonVariants({ size: "sm", className: "mt-4" })}
            >
              Buat Quiz Baru
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
