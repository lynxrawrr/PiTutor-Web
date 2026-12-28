"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { approveCourse, rejectCourse } from "@/lib/actions/course.actions";

export function CourseReviewActions({
  courseId,
  disabled,
}: {
  courseId: string;
  disabled: boolean;
}) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<"approve" | "reject" | null>(
    null,
  );

  async function runAction(action: "approve" | "reject") {
    setPendingAction(action);

    try {
      if (action === "approve") {
        await approveCourse(courseId, "Course sudah sesuai standar.");
        toast.success("Course berhasil disetujui.");
      } else {
        await rejectCourse(courseId, "Tambahkan detail lesson dan modul pendukung.");
        toast.info("Course ditolak.");
      }

      router.refresh();
    } catch {
      toast.error("Gagal melakukan aksi review.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || pendingAction !== null}
        onClick={() => runAction("reject")}
      >
        {pendingAction === "reject" ? (
          <Loader2
            className="size-3.5 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <XCircle
            className="size-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        Reject
      </Button>
      <Button
        size="sm"
        disabled={disabled || pendingAction !== null}
        onClick={() => runAction("approve")}
      >
        {pendingAction === "approve" ? (
          <Loader2
            className="size-3.5 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2
            className="size-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        Approve
      </Button>
    </>
  );
}
