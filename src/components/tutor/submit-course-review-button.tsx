"use client";

import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { submitCourseForReview } from "@/lib/actions/course.actions";

type SubmitCourseReviewButtonProps = {
  courseId: string;
  disabled?: boolean;
};

export function SubmitCourseReviewButton({
  courseId,
  disabled,
}: SubmitCourseReviewButtonProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="relative">
      <Button
        size="icon"
        className="min-h-10 min-w-10"
        aria-label="Submit review"
        disabled={disabled || isPending}
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            try {
              await submitCourseForReview(courseId);
              router.refresh();
            } catch (error) {
              setMessage(
                error instanceof Error
                  ? error.message
                  : "Course gagal disubmit.",
              );
            }
          });
        }}
      >
        {isPending ? (
          <Loader2
            className="size-4 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <Send className="size-4" strokeWidth={1.75} aria-hidden="true" />
        )}
      </Button>
      {message ? (
        <span
          role="alert"
          className="absolute right-0 top-12 z-10 w-52 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] p-2.5 text-xs font-medium text-[var(--danger)] shadow-md"
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}
