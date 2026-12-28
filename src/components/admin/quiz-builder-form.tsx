"use client";

import { AlertCircle, CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  createQuestion,
  createQuiz,
  createQuizCategory,
  deleteQuiz,
} from "@/lib/actions/quiz.actions";
import { formatZodError } from "@/lib/utils/error";

type DraftQuestion = {
  prompt: string;
  explanation: string;
  options: string[];
  correctIndex: number;
};

const defaultOptions = ["", "", "", ""];

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

const textareaClassName =
  "mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

type QuizBuilderFormProps = {
  categories: string[];
  initialData?: {
    id: string;
    title: string;
    description: string;
    categoryName: string;
    categoryDescription: string;
    timeLimit: number;
    questions: DraftQuestion[];
  };
};

export function QuizBuilderForm({
  categories,
  initialData,
}: QuizBuilderFormProps) {
  const router = useRouter();
  const [categoryName, setCategoryName] = useState(
    initialData?.categoryName ?? "",
  );
  const isInitialCategoryOutsideActive =
    Boolean(initialData?.categoryName) &&
    !categories.includes(initialData?.categoryName ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [timeLimit, setTimeLimit] = useState(initialData?.timeLimit ?? 15);

  const [questions, setQuestions] = useState<DraftQuestion[]>(
    initialData?.questions ?? [
      {
        prompt: "",
        explanation: "",
        options: [...defaultOptions],
        correctIndex: 0,
      },
    ],
  );

  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function addQuestion() {
    setQuestions([
      ...questions,
      {
        prompt: "",
        explanation: "",
        options: [...defaultOptions],
        correctIndex: 0,
      },
    ]);
  }

  function removeQuestion(index: number) {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  }

  function updateQuestion(
    index: number,
    field: keyof DraftQuestion,
    value: string | number | string[],
  ) {
    setQuestions(
      questions.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    );
  }

  function updateOption(qIndex: number, optIndex: number, value: string) {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[optIndex] = value;
    setQuestions(newQuestions);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      try {
        if (initialData?.id) {
          await deleteQuiz(initialData.id);
        }

        const category = await createQuizCategory({
          name: categoryName,
          description: "",
        });
        const quiz = await createQuiz({
          categoryId: category.id,
          title,
          description,
          timeLimit,
        });

        for (let i = 0; i < questions.length; i++) {
          const q = questions[i];
          await createQuestion({
            quizId: quiz.id,
            prompt: q.prompt,
            explanation: q.explanation,
            order: i + 1,
            options: q.options.map((option, index) => ({
              text: option,
              isCorrect: index === q.correctIndex,
            })),
          });
        }

        toast.success(
          initialData?.id
            ? "Quiz berhasil diperbarui."
            : "Quiz berhasil dibuat.",
        );
        router.push("/dashboard/admin/quizzes");
        router.refresh();
      } catch (error) {
        const msg = formatZodError(error);
        setMessage(msg);
        toast.error(msg);
      }
    });
  }

  return (
    <form className="grid gap-6 lg:grid-cols-12" onSubmit={handleSubmit}>
      <div className="space-y-4 lg:col-span-5">
        <div>
          <label
            htmlFor="quiz-category"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Kategori
          </label>
          <select
            id="quiz-category"
            required
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            className={inputClassName}
          >
            <option value="">Pilih Kategori</option>
            {isInitialCategoryOutsideActive && initialData?.categoryName ? (
              <option value={initialData.categoryName}>
                {initialData.categoryName} (Tersimpan)
              </option>
            ) : null}
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="quiz-title"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Judul Quiz
          </label>
          <input
            id="quiz-title"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Latihan UTS Struktur Data"
            className={inputClassName}
          />
        </div>

        <div>
          <label
            htmlFor="quiz-description"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Deskripsi Quiz
          </label>
          <textarea
            id="quiz-description"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${textareaClassName} min-h-32`}
            placeholder="Tuliskan ringkasan materi yang diujikan..."
          />
        </div>

        <div>
          <label
            htmlFor="quiz-time-limit"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Batas Waktu (Menit)
          </label>
          <input
            id="quiz-time-limit"
            required
            type="number"
            min={1}
            value={timeLimit}
            onChange={(event) => setTimeLimit(Number(event.target.value))}
            className={`${inputClassName} tabular-nums`}
          />
        </div>
      </div>

      <div className="space-y-4 lg:col-span-7">
        {questions.map((q, qIndex) => (
          <div
            key={qIndex}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                Soal {String(qIndex + 1).padStart(2, "0")}
              </span>
              {questions.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus soal ${qIndex + 1}`}
                  onClick={() => removeQuestion(qIndex)}
                  className="size-9 text-[var(--danger)] hover:bg-[var(--danger-subtle)]"
                >
                  <Trash2
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Button>
              )}
            </div>

            <div>
              <label
                htmlFor={`quiz-q-prompt-${qIndex}`}
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Pertanyaan
              </label>
              <textarea
                id={`quiz-q-prompt-${qIndex}`}
                required
                value={q.prompt}
                onChange={(event) =>
                  updateQuestion(qIndex, "prompt", event.target.value)
                }
                className="mt-1.5 min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </div>

            <fieldset className="mt-4 space-y-2">
              <legend className="text-xs font-semibold text-[var(--text-primary)]">
                Opsi Jawaban (pilih satu jawaban benar)
              </legend>
              {q.options.map((option, optIndex) => (
                <div
                  key={optIndex}
                  className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2"
                >
                  <input
                    id={`quiz-q-${qIndex}-opt-radio-${optIndex}`}
                    type="radio"
                    name={`correct-option-${qIndex}`}
                    aria-label={`Tandai opsi ${String.fromCharCode(65 + optIndex)} sebagai jawaban benar`}
                    checked={q.correctIndex === optIndex}
                    onChange={() =>
                      updateQuestion(qIndex, "correctIndex", optIndex)
                    }
                    className="size-4 accent-[var(--accent)]"
                  />
                  <label
                    htmlFor={`quiz-q-${qIndex}-opt-text-${optIndex}`}
                    className="sr-only"
                  >
                    Teks opsi {String.fromCharCode(65 + optIndex)}
                  </label>
                  <input
                    id={`quiz-q-${qIndex}-opt-text-${optIndex}`}
                    required
                    value={option}
                    onChange={(event) =>
                      updateOption(qIndex, optIndex, event.target.value)
                    }
                    className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]/70"
                    placeholder={`Opsi ${String.fromCharCode(65 + optIndex)}`}
                  />
                </div>
              ))}
            </fieldset>

            <div className="mt-4">
              <label
                htmlFor={`quiz-q-exp-${qIndex}`}
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Pembahasan
              </label>
              <textarea
                id={`quiz-q-exp-${qIndex}`}
                value={q.explanation}
                onChange={(event) =>
                  updateQuestion(qIndex, "explanation", event.target.value)
                }
                className="mt-1.5 min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="secondary"
          onClick={addQuestion}
          className="w-full border-dashed"
        >
          <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Tambah Soal
        </Button>

        {message ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] p-3.5 text-xs font-medium text-[var(--danger)]"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{message}</span>
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2
              className="size-4 animate-spin"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
          {initialData ? "Simpan Perubahan" : "Simpan Quiz"}
        </Button>
      </div>
    </form>
  );
}
