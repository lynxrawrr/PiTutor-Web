"use client";

import { useMachine } from "@xstate/react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { VideoEmbedPlayer } from "@/components/video/video-embed-player";
import {
  markLessonComplete,
  submitCourseRating,
} from "@/lib/actions/course.actions";
import { courseLearningMachine } from "@/lib/machines/course-learning.machine";
import { cn } from "@/lib/utils";
import { detectVideoProvider, getVideoEmbedUrl } from "@/lib/utils/video";
import type { CourseDto } from "@/types/dtos";

const ratingLabels: Record<number, string> = {
  1: "Kurang memuaskan",
  2: "Perlu perbaikan",
  3: "Cukup baik",
  4: "Bagus",
  5: "Sangat memuaskan",
};

export function CourseLearningDemo({ course }: { course: CourseDto }) {
  const [snapshot, send] = useMachine(courseLearningMachine);
  const lessons = course.lessons;
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    Array.from(
      new Set(
        lessons.filter((lesson) => lesson.completed).map((lesson) => lesson.id),
      ),
    ),
  );
  const [isEnrollmentCompleted, setIsEnrollmentCompleted] = useState<boolean>(
    () =>
      lessons.length > 0 &&
      (course.progress === 100 ||
        lessons.every((lesson) => Boolean(lesson.completed))),
  );

  // Rating State
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");

  useEffect(() => {
    if (!lessons[0]) {
      return;
    }

    send({ type: "CONTINUE_LEARNING" });
    send({ type: "SELECT_LESSON", lessonId: lessons[0].id });
  }, [lessons, send]);

  useEffect(() => {
    if (!snapshot.matches("loadingVideo")) {
      return;
    }

    const timer = window.setTimeout(() => {
      const lesson = lessons.find(
        (item) => item.id === snapshot.context.selectedLessonId,
      );
      const embedUrl = lesson ? getVideoEmbedUrl(lesson.videoUrl) : null;

      send(
        embedUrl
          ? { type: "VIDEO_READY" }
          : { type: "VIDEO_ERROR", error: "Video URL tidak valid." },
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [lessons, send, snapshot]);

  const activeLesson =
    lessons.find((lesson) => lesson.id === snapshot.context.selectedLessonId) ??
    lessons[0];

  const activeLessonIndex = activeLesson
    ? lessons.findIndex((lesson) => lesson.id === activeLesson.id)
    : -1;
  const videoProvider = activeLesson
    ? detectVideoProvider(activeLesson.videoUrl)
    : null;
  const embedUrl = activeLesson
    ? activeLesson.embedUrl ?? getVideoEmbedUrl(activeLesson.videoUrl)
    : null;
  const isCompleted = activeLesson
    ? completedLessonIds.includes(activeLesson.id)
    : false;
  const progress =
    lessons.length === 0
      ? 0
      : Math.round((completedLessonIds.length / lessons.length) * 100);
  const hasModuleUrl = Boolean(
    activeLesson?.moduleUrl && activeLesson.moduleUrl !== "#",
  );

  const lessonStateLabel = useMemo(() => {
    if (snapshot.matches("loadingVideo")) return "Memuat video";
    if (snapshot.matches("savingProgress")) return "Menyimpan progres";
    if (snapshot.matches("courseCompleted")) return "Course selesai";
    if (snapshot.matches("submittingRating")) return "Mengirim ulasan";
    if (snapshot.matches("ratingSubmitted")) return "Ulasan terkirim";
    if (snapshot.matches("videoError")) return "Video bermasalah";
    return "Sedang belajar";
  }, [snapshot]);

  function selectLesson(lessonId: string) {
    send({ type: "SELECT_LESSON", lessonId });
  }

  async function markComplete() {
    if (!activeLesson || !course.enrollmentId) {
      toast.error("Enrollment tidak ditemukan.");
      return;
    }

    send({ type: "MARK_COMPLETE" });

    try {
      const updatedEnrollment = await markLessonComplete({
        enrollmentId: course.enrollmentId,
        lessonId: activeLesson.id,
      });

      const nextCompletedIds = Array.from(
        new Set([...completedLessonIds, activeLesson.id]),
      );
      setCompletedLessonIds(nextCompletedIds);
      toast.success("Materi ditandai selesai.");

      if (updatedEnrollment.status === "COMPLETED") {
        setIsEnrollmentCompleted(true);
        send({ type: "COURSE_COMPLETED" });
        toast.success("Seluruh materi pada course ini selesai.");
      } else {
        send({ type: "SAVE_SUCCESS" });
      }
    } catch {
      toast.error("Gagal menyimpan progres.");
      send({ type: "SAVE_FAILED", error: "Gagal menyimpan progres." });
    }
  }

  async function handleRatingSubmit() {
    if (!course.enrollmentId) {
      toast.error("Enrollment tidak ditemukan.");
      return;
    }

    if (!isEnrollmentCompleted) {
      toast.error(
        "Selesaikan semua materi terlebih dahulu sebelum memberi rating.",
      );
      return;
    }

    if (rating === 0) {
      toast.error("Pilih rating terlebih dahulu.");
      return;
    }

    send({ type: "SUBMIT_RATING" });

    try {
      await submitCourseRating({
        enrollmentId: course.enrollmentId,
        rating,
        review,
      });
      toast.success("Terima kasih atas ulasan Anda.");
      send({ type: "RATING_SUCCESS" });
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Gagal mengirim ulasan.";
      toast.error(message);
      send({ type: "RATING_FAILED", error: message });
    }
  }

  if (lessons.length === 0 || !activeLesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] p-6 text-[var(--text-primary)]">
        <Card className="w-full max-w-lg p-8 text-center">
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            {course.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Course ini belum memiliki materi pembelajaran. Silakan cek kembali
            setelah tutor menambahkan lesson.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href={`/dashboard/learner/courses/${course.slug}`}
              className={buttonVariants({ variant: "secondary" })}
            >
              <ArrowLeft
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Kembali ke Detail Course
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (
    snapshot.matches("courseCompleted") ||
    snapshot.matches("submittingRating") ||
    snapshot.matches("ratingSubmitted")
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--canvas)] p-4 text-[var(--text-primary)] md:p-8">
        <Card className="w-full max-w-2xl overflow-hidden">
          <div className="border-b border-[var(--border)] bg-[var(--accent-subtle)] px-6 py-8 text-center md:px-10">
            <div className="mx-auto flex size-14 items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--surface)] text-[var(--accent)]">
              <Award className="size-7" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)] md:text-3xl">
              Course Selesai
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Anda telah menyelesaikan{" "}
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {completedLessonIds.length}/{lessons.length}
              </span>{" "}
              materi pada{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {course.title}
              </span>
              .
            </p>
          </div>

          <div className="p-6 md:p-8">
            {!snapshot.matches("ratingSubmitted") ? (
              <div className="space-y-6">
                <div className="text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Beri rating pengalaman belajar
                  </p>
                  <div
                    className="mt-4 flex justify-center gap-2"
                    role="radiogroup"
                    aria-label="Rating course"
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= rating;
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} dari 5 bintang - ${ratingLabels[star]}`}
                          onClick={() => setRating(star)}
                          className="rounded-lg p-1.5 transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                        >
                          <Star
                            strokeWidth={1.75}
                            className={cn(
                              "size-8 transition-colors",
                              active
                                ? "fill-[var(--warning)] text-[var(--warning)]"
                                : "text-[var(--border)] hover:text-[var(--warning)]",
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)]">
                    {rating > 0
                      ? ratingLabels[rating]
                      : "Pilih 1 sampai 5 bintang"}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="course-review-textarea"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Ulasan Anda (opsional)
                  </label>
                  <textarea
                    id="course-review-textarea"
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Bagikan bagian materi yang paling membantu atau saran untuk tutor..."
                    className="min-h-[110px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
                  />
                </div>

                {snapshot.context.error ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] px-4 py-3 text-xs font-medium text-[var(--danger)]"
                  >
                    {snapshot.context.error}
                  </div>
                ) : null}

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleRatingSubmit}
                  disabled={snapshot.matches("submittingRating") || rating === 0}
                >
                  {snapshot.matches("submittingRating") ? (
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
                  {rating > 0 ? "Kirim Ulasan" : "Pilih Rating Terlebih Dahulu"}
                </Button>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-subtle)] px-6 py-8 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-[var(--success)] text-white">
                  <CheckCircle2
                    className="size-6"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[var(--text-primary)]">
                  Ulasan berhasil disimpan
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Terima kasih sudah membantu tutor dan mahasiswa lain di
                  Pitutor.
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => selectLesson(activeLesson.id)}
              >
                <ArrowLeft
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Kembali ke Materi
              </Button>
              <Link
                href="/dashboard/learner"
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Ke Dashboard Learner
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--text-primary)]">
      {/* Compact Workspace Topbar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/dashboard/learner/courses/${course.slug}`}
            aria-label="Kembali ke detail course"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {course.title}
            </p>
            <p className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
              {completedLessonIds.length}/{lessons.length} selesai ({progress}%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isEnrollmentCompleted && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => send({ type: "COURSE_COMPLETED" })}
            >
              <Star
                className="size-3.5 text-[var(--warning)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Beri Rating
            </Button>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Main 70/30 Split Content */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-6 p-4 md:p-6 lg:grid-cols-12">
        {/* Left 70% (~8 cols): Video Player + Details + Module PDF */}
        <main className="space-y-6 lg:col-span-8">
          <div className="space-y-3">
            {snapshot.matches("loadingVideo") ? (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[#111315] text-white">
                <Loader2
                  className="size-8 animate-spin text-[#2DD4BF]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="font-mono text-xs text-[#A1A1AA]">
                  Memuat video...
                </p>
              </div>
            ) : (
              <VideoEmbedPlayer
                title={activeLesson.title}
                embedUrl={embedUrl}
              />
            )}

            {videoProvider === "GOOGLE_DRIVE" && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-2">
                  <Info
                    className="size-4 shrink-0 text-[var(--accent)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Video Google Drive memerlukan izin akses{" "}
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Anyone with the link
                  </strong>{" "}
                  agar dapat diputar.
                </span>
                <a
                  href={activeLesson.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                >
                  Buka di tab baru
                  <ExternalLink
                    className="size-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              </div>
            )}
          </div>

          {/* Lesson Header & Complete Action */}
          <Card className="p-5 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{lessonStateLabel}</Badge>
                  <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    Lesson {activeLessonIndex + 1} dari {lessons.length} ·{" "}
                    {activeLesson.duration} menit
                  </span>
                </div>
                <h1 className="mt-2.5 text-xl font-bold tracking-tight text-[var(--text-primary)] md:text-2xl">
                  {activeLesson.title}
                </h1>
              </div>

              <Button
                className="shrink-0"
                disabled={isCompleted || snapshot.matches("savingProgress")}
                onClick={markComplete}
              >
                {snapshot.matches("savingProgress") ? (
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
                {isCompleted ? "Sudah Selesai" : "Tandai Selesai"}
              </Button>
            </div>

            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Deskripsi Materi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {activeLesson.description ||
                  "Tidak ada deskripsi tambahan untuk materi ini."}
              </p>
            </div>

            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Modul Pembelajaran
              </h2>
              <div className="mt-3">
                {hasModuleUrl ? (
                  <a
                    href={activeLesson.moduleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] hover:text-[var(--accent)]"
                  >
                    <FileText
                      className="size-4 text-[var(--accent)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Buka Modul PDF</span>
                    <ExternalLink
                      className="size-3.5 text-[var(--text-secondary)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                    <FileText
                      className="size-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Belum ada modul PDF untuk materi ini.</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-5">
              <Button
                variant="secondary"
                size="sm"
                disabled={activeLessonIndex <= 0}
                onClick={() => selectLesson(lessons[activeLessonIndex - 1].id)}
              >
                <ArrowLeft
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Sebelumnya
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={activeLessonIndex >= lessons.length - 1}
                onClick={() => selectLesson(lessons[activeLessonIndex + 1].id)}
              >
                Selanjutnya
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </Card>
        </main>

        {/* Right 30% (~4 cols): Lesson List Sidebar & Progress */}
        <aside className="lg:col-span-4">
          <Card className="sticky top-20 overflow-hidden">
            <div className="border-b border-[var(--border)] p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Daftar Materi
                </h2>
                <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
                  {completedLessonIds.length}/{lessons.length} selesai
                </span>
              </div>
              <Progress value={progress} className="mt-3 h-2" />
            </div>

            <div className="max-h-[60vh] divide-y divide-[var(--border)] overflow-y-auto lg:max-h-[calc(100vh-12rem)]">
              {lessons.map((lesson, index) => {
                const isActive = lesson.id === activeLesson.id;
                const completed = completedLessonIds.includes(lesson.id);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => selectLesson(lesson.id)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150",
                      isActive
                        ? "bg-[var(--accent-subtle)]"
                        : "bg-[var(--surface)] hover:bg-[var(--surface-subtle)]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold tabular-nums",
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : completed
                            ? "border-[var(--success)]/40 bg-[var(--success-subtle)] text-[var(--success)]"
                            : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
                      )}
                    >
                      {completed ? (
                        <CheckCircle2
                          className="size-3.5"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      ) : (
                        index + 1
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "line-clamp-2 text-sm leading-snug",
                          isActive
                            ? "font-semibold text-[var(--accent)]"
                            : "font-medium text-[var(--text-primary)]",
                        )}
                      >
                        {lesson.title}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                        {lesson.duration} menit
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
