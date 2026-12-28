"use client";

import { Edit, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function QuizActions({ quizId }: { quizId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("Hapus quiz ini? Semua pertanyaan akan hilang.")) return;
    setIsDeleting(true);
    try {
      const { deleteQuiz } = await import("@/lib/actions/quiz.actions");
      await deleteQuiz(quizId);
      toast.success("Quiz berhasil dihapus.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex shrink-0 gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Edit quiz"
        onClick={() => router.push(`/dashboard/admin/quizzes/${quizId}/edit`)}
        className="min-h-10 min-w-10 text-[var(--text-secondary)] hover:text-[var(--accent)]"
      >
        <Edit className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Hapus quiz"
        disabled={isDeleting}
        onClick={handleDelete}
        className="min-h-10 min-w-10 text-[var(--text-secondary)] hover:bg-[var(--danger-subtle)] hover:text-[var(--danger)]"
      >
        {isDeleting ? (
          <Loader2
            className="size-4 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
