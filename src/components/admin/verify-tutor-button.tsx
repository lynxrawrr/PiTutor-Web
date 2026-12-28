"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { verifyTutor } from "@/lib/actions/admin.actions";

export function VerifyTutorButton({
  tutorId,
  verified,
}: {
  tutorId: string;
  verified: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleVerify() {
    setPending(true);

    try {
      await verifyTutor(tutorId);
      toast.success("Tutor berhasil diverifikasi.");
      router.refresh();
    } catch {
      toast.error("Gagal memverifikasi tutor.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      size="sm"
      variant={verified ? "secondary" : "default"}
      disabled={verified || pending}
      onClick={handleVerify}
    >
      {pending ? (
        <Loader2
          className="size-3.5 animate-spin"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : (
        <ShieldCheck
          className="size-3.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      {verified ? "Verified" : "Verify"}
    </Button>
  );
}
