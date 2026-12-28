"use client";

import { ArrowRight, CircleHelp, Clock3, Search, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuizzes } from "@/hooks/use-quiz";

export function QuizCatalogClient() {
  const [search, setSearch] = useState("");
  const { data: response, isLoading, isError } = useQuizzes();

  const totalPoints = response?.totalPoints ?? 0;

  const groupedQuizzes = useMemo(() => {
    const quizzes = response?.data ?? [];
    const normalizedSearch = search.toLowerCase();
    const filtered = quizzes.filter((quiz) =>
      `${quiz.title} ${quiz.category} ${quiz.description}`
        .toLowerCase()
        .includes(normalizedSearch),
    );

    const groups: Record<string, typeof quizzes> = {};
    for (const quiz of filtered) {
      if (!groups[quiz.category]) {
        groups[quiz.category] = [];
      }
      groups[quiz.category].push(quiz);
    }
    return Object.entries(groups);
  }, [response?.data, search]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--accent)]">
              Bank Soal & Evaluasi
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Latihan Kuis Kampus
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Uji pemahaman materi kuliah dengan kuis pilihan ganda berwaktu,
              skor otomatis, dan pembahasan setelah selesai.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--accent-subtle)] px-5 py-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--accent)]">
              <Trophy
                className="size-5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                {totalPoints}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                Total Poin
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Kategori Bank Soal
        </h2>
        <label className="flex h-11 w-full items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 transition-colors focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 sm:w-72">
          <Search
            className="size-4 shrink-0 text-[var(--text-secondary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="sr-only">Cari kuis</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/70"
            placeholder="Cari kuis atau topik..."
          />
        </label>
      </div>

      {isError ? <ErrorState message="Data quiz gagal dimuat." /> : null}

      {isLoading ? (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="p-5">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="mt-4 h-6 w-3/4" />
              <Skeleton className="mt-3 h-10 w-full" />
              <Skeleton className="mt-5 h-8 w-full" />
            </Card>
          ))}
        </section>
      ) : null}

      {!isLoading && groupedQuizzes.length === 0 ? (
        <EmptyState
          icon={CircleHelp}
          title="Quiz tidak ditemukan"
          description="Coba kata kunci lain atau tunggu admin menambahkan paket soal baru."
        />
      ) : null}

      {!isLoading && groupedQuizzes.length > 0 ? (
        <div className="space-y-8">
          {groupedQuizzes.map(([category, categoryQuizzes]) => (
            <section key={category}>
              <h3 className="mb-4 border-b border-[var(--border)] pb-2 text-base font-bold text-[var(--text-primary)]">
                {category}
              </h3>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {categoryQuizzes.map((quiz) => (
                  <Link
                    key={quiz.id}
                    href={`/dashboard/learner/quizzes/${quiz.id}`}
                    className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <Card className="flex h-full flex-col p-5 transition-colors duration-150 group-hover:border-[var(--accent)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)]">
                          <CircleHelp
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>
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
                      </div>

                      <h4 className="mt-4 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                        {quiz.title}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {quiz.description}
                      </p>

                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs">
                          <span className="inline-flex items-center gap-3 text-[var(--text-secondary)] tabular-nums">
                            <span>{quiz.totalQuestions} soal</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock3
                                className="size-3.5"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              {quiz.timeLimit} menit
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                            Mulai
                            <ArrowRight
                              className="size-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}
