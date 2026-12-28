"use client";

import { useMachine } from "@xstate/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { submitQuizAttempt } from "@/lib/actions/quiz.actions";
import { quizMachine } from "@/lib/machines/quiz.machine";
import { cn } from "@/lib/utils";
import type { QuizDto } from "@/types/dtos";

export function QuizSession({ quiz }: { quiz: QuizDto }) {
  const [snapshot, send] = useMachine(quizMachine);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Real-time Timer State
  const [timeLeft, setTimeLeft] = useState((quiz.timeLimit ?? 15) * 60);

  const selectedAnswers = snapshot.context.answers;
  const answeredCount = Object.keys(selectedAnswers).length;
  const progress =
    quiz.questions.length === 0
      ? 0
      : Math.round((answeredCount / quiz.questions.length) * 100);

  const score = useMemo(() => {
    if (quiz.questions.length === 0) return 0;
    const correct = quiz.questions.filter((item) => {
      const selectedOptionId = selectedAnswers[item.id];
      return item.options.some(
        (option) => option.id === selectedOptionId && option.isCorrect,
      );
    }).length;

    return Math.round((correct / quiz.questions.length) * 100);
  }, [quiz.questions, selectedAnswers]);

  const submitQuiz = useCallback(async () => {
    send({ type: "SUBMIT" });
    setError(null);

    try {
      const attempt = await submitQuizAttempt({
        quizId: quiz.id,
        answers: Object.entries(selectedAnswers).map(
          ([questionId, optionId]) => ({
            questionId,
            optionId,
          }),
        ),
      });
      send({ type: "SUBMIT_SUCCESS" });
      send({ type: "CALCULATE_DONE", score: attempt.score ?? score });
      toast.success("Kuis berhasil diselesaikan.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Submit quiz gagal.";
      setError(message);
      send({ type: "SUBMIT_FAILED", error: message });
      toast.error(message);
    }
  }, [quiz.id, selectedAnswers, send, score]);

  useEffect(() => {
    if (!snapshot.matches("answering")) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          void submitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [snapshot, submitQuiz]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const question = quiz.questions[questionIndex];

  function startQuiz() {
    send({ type: "SELECT_CATEGORY", categoryId: quiz.category });
    send({ type: "LOAD_SUCCESS" });
  }

  if (quiz.questions.length === 0) {
    return (
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <CircleHelp
          className="mx-auto size-8 text-[var(--text-secondary)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
          {quiz.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Kuis ini belum memiliki pertanyaan. Silakan pilih kuis lain dari bank
          soal.
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard/learner/quizzes"
            className={buttonVariants({ variant: "secondary" })}
          >
            Kembali ke Bank Soal
          </Link>
        </div>
      </Card>
    );
  }

  if (
    snapshot.matches("selectingCategory") ||
    snapshot.matches("loadingQuestions")
  ) {
    return (
      <Card className="mx-auto max-w-2xl p-6 text-center md:p-8">
        <Badge>{quiz.category}</Badge>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)] md:text-3xl">
          {quiz.title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
          {quiz.description}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 font-mono text-xs font-medium text-[var(--text-primary)] tabular-nums">
          <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2">
            <Clock3
              className="size-4 text-[var(--accent)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {quiz.timeLimit} menit
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2">
            <CircleHelp
              className="size-4 text-[var(--accent)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {quiz.questions.length} butir soal
          </span>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/dashboard/learner/quizzes"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Kembali
          </Link>
          <Button size="lg" onClick={startQuiz}>
            Mulai Kuis
          </Button>
        </div>
      </Card>
    );
  }

  if (snapshot.matches("reviewingAnswers")) {
    return (
      <Card className="mx-auto max-w-3xl p-6 md:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Review Jawaban
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Periksa kembali soal yang sudah atau belum dijawab sebelum mengirim
          kuis.
        </p>

        <div className="mt-6 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
          {quiz.questions.map((item, index) => {
            const answered = Boolean(selectedAnswers[item.id]);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 px-4 py-3.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIndex(index);
                    send({ type: "BACK" });
                  }}
                  className="text-left text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline"
                >
                  <span className="mr-2 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="line-clamp-1">{item.prompt}</span>
                </button>
                <Badge variant={answered ? "green" : "orange"}>
                  {answered ? "Terjawab" : "Belum dijawab"}
                </Badge>
              </div>
            );
          })}
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] px-4 py-3 text-xs font-medium text-[var(--danger)]"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-5">
          <Button variant="secondary" onClick={() => send({ type: "BACK" })}>
            Kembali ke Soal
          </Button>
          <Button onClick={submitQuiz}>Kirim Jawaban</Button>
        </div>
      </Card>
    );
  }

  if (snapshot.matches("submitting") || snapshot.matches("calculatingScore")) {
    return (
      <Card className="mx-auto max-w-xl p-10 text-center">
        <Loader2
          className="mx-auto size-10 animate-spin text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
          Menghitung skor...
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Sedang memvalidasi jawaban Anda di server.
        </p>
      </Card>
    );
  }

  if (
    snapshot.matches("showingResult") ||
    snapshot.matches("showingDiscussion")
  ) {
    const resultScore = snapshot.context.score ?? score;

    return (
      <Card className="mx-auto max-w-3xl p-6 md:p-8">
        <div className="text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-xl border border-[var(--success)]/30 bg-[var(--success-subtle)] text-[var(--success)]">
            <CheckCircle2
              className="size-7"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <p className="mt-4 text-xs font-semibold text-[var(--text-secondary)]">
            Hasil Kuis
          </p>
          <h1 className="mt-1 font-mono text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums md:text-5xl">
            {resultScore}
            <span className="text-lg font-medium text-[var(--text-secondary)]">
              /100
            </span>
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            {resultScore >= 80
              ? "Pemahaman Anda pada topik ini sudah sangat baik."
              : "Tinjau pembahasan di bawah untuk memperkuat konsep yang masih keliru."}
          </p>
        </div>

        {snapshot.matches("showingDiscussion") ? (
          <div className="mt-8 space-y-4 border-t border-[var(--border)] pt-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Pembahasan Soal
            </h2>
            {quiz.questions.map((item, index) => {
              const selectedOption = item.options.find(
                (option) => option.id === selectedAnswers[item.id],
              );
              const isCorrect = Boolean(selectedOption?.isCorrect);

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5"
                >
                  <p className="text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                    <span className="mr-2 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      {String(index + 1).padStart(2, "0")}.
                    </span>
                    {item.prompt}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">
                      Jawaban Anda:
                    </span>
                    <Badge variant={isCorrect ? "green" : "red"}>
                      {selectedOption?.text ?? "Belum dijawab"}
                    </Badge>
                  </div>
                  <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Pembahasan:{" "}
                    </span>
                    {item.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col justify-center gap-3 border-t border-[var(--border)] pt-6 sm:flex-row">
          {snapshot.matches("showingDiscussion") ? (
            <Link
              href="/dashboard/learner/quizzes"
              className={buttonVariants({ variant: "secondary" })}
            >
              Kembali ke Bank Soal
            </Link>
          ) : (
            <Button
              variant="secondary"
              onClick={() => send({ type: "VIEW_DISCUSSION" })}
            >
              Lihat Pembahasan
            </Button>
          )}
          <Button
            onClick={() => {
              setQuestionIndex(0);
              setTimeLeft((quiz.timeLimit ?? 15) * 60);
              send({ type: "RETAKE" });
              send({ type: "LOAD_SUCCESS" });
            }}
          >
            Ulangi Kuis
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_290px]">
      <Card className="p-6 md:p-8">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-start md:justify-between">
          <div>
            <Badge>{quiz.category}</Badge>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-[var(--text-primary)] md:text-2xl">
              {quiz.title}
            </h1>
          </div>
          <div
            aria-label={`Sisa waktu ${formatTime(timeLeft)}`}
            className={cn(
              "inline-flex items-center gap-2 self-start rounded-lg border px-3.5 py-2 font-mono text-base font-semibold tabular-nums",
              timeLeft <= 60
                ? "border-[var(--danger)]/40 bg-[var(--danger-subtle)] text-[var(--danger)]"
                : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-primary)]",
            )}
          >
            <Clock3
              className="size-4 text-[var(--accent)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="mt-6">
          <p className="font-mono text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            Soal {String(questionIndex + 1).padStart(2, "0")} dari{" "}
            {String(quiz.questions.length).padStart(2, "0")}
          </p>
          <h2 className="mt-3 text-lg font-semibold leading-snug text-[var(--text-primary)] md:text-xl">
            {question.prompt}
          </h2>

          <div
            className="mt-6 space-y-3"
            role="radiogroup"
            aria-label={`Pilihan jawaban soal ${questionIndex + 1}`}
          >
            {question.options.map((option, index) => {
              const selected = selectedAnswers[question.id] === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    send({
                      type: "ANSWER_QUESTION",
                      questionId: question.id,
                      optionId: option.id,
                    })
                  }
                  className={cn(
                    "flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--accent)]/60 hover:bg-[var(--surface-subtle)]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold",
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
                      )}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-sm font-medium leading-snug md:text-base">
                      {option.text}
                    </span>
                  </div>
                  {selected ? (
                    <CheckCircle2
                      className="size-5 shrink-0 text-[var(--accent)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-5">
          <Button
            variant="secondary"
            onClick={() => setQuestionIndex((value) => Math.max(0, value - 1))}
            disabled={questionIndex === 0}
          >
            <ArrowLeft
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Sebelumnya
          </Button>
          {questionIndex === quiz.questions.length - 1 ? (
            <Button onClick={() => send({ type: "REVIEW" })}>
              Review Jawaban
            </Button>
          ) : (
            <Button
              onClick={() =>
                setQuestionIndex((value) =>
                  Math.min(quiz.questions.length - 1, value + 1),
                )
              }
            >
              Selanjutnya
              <ArrowRight
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Button>
          )}
        </div>
      </Card>

      <aside className="space-y-4">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Navigasi Soal
          </h2>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between font-mono text-xs tabular-nums">
              <span className="text-[var(--text-secondary)]">
                {answeredCount}/{quiz.questions.length} terjawab
              </span>
              <span className="font-semibold text-[var(--accent)]">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {quiz.questions.map((item, index) => {
              const isCurrent = questionIndex === index;
              const isAnswered = Boolean(selectedAnswers[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Soal ${index + 1}${isAnswered ? " (terjawab)" : ""}`}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => setQuestionIndex(index)}
                  className={cn(
                    "h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
                    isCurrent
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : isAnswered
                        ? "border-[var(--success)]/40 bg-[var(--success-subtle)] text-[var(--success)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                  )}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Info Kuis
          </p>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Jumlah soal</dt>
              <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {quiz.totalQuestions}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Durasi</dt>
              <dd className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {quiz.timeLimit} menit
              </dd>
            </div>
          </dl>
        </Card>
      </aside>
    </div>
  );
}
