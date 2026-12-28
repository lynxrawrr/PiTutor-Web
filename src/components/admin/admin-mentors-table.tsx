"use client";

import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Loader2,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { VerifyTutorButton } from "@/components/admin/verify-tutor-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { verifyTutor } from "@/lib/actions/admin.actions";

export type AdminMentorRow = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  institution: string | null;
  major: string | null;
  headline: string;
  bio: string;
  expertise: string[];
  verified: boolean;
  createdAt: string;
  coursesCount: number;
  schedulesCount: number;
};

function formatJoinDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function AdminMentorsTable({ mentors }: { mentors: AdminMentorRow[] }) {
  const router = useRouter();
  const [selectedMentor, setSelectedMentor] = useState<AdminMentorRow | null>(
    null,
  );
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedMentor) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedMentor(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedMentor]);

  async function handleVerifyInDrawer(tutorId: string) {
    setVerifyingId(tutorId);
    try {
      await verifyTutor(tutorId);
      toast.success("Tutor berhasil diverifikasi.");
      setSelectedMentor(null);
      router.refresh();
    } catch {
      toast.error("Gagal memverifikasi tutor.");
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <>
      <Card className="overflow-hidden">
        {mentors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Tutor</th>
                  <th className="px-5 py-3">Headline</th>
                  <th className="px-5 py-3">Keahlian</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {mentors.map((mentor) => (
                  <tr
                    key={mentor.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {mentor.avatarUrl ? (
                          <Image
                            className="size-10 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                            src={mentor.avatarUrl}
                            alt={mentor.name}
                            width={40}
                            height={40}
                          />
                        ) : (
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-subtle)] text-sm font-semibold text-[var(--accent)]">
                            {mentor.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--text-primary)]">
                            {mentor.name}
                          </p>
                          <p className="truncate text-xs text-[var(--text-secondary)]">
                            {mentor.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                      {mentor.headline}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {mentor.expertise.length > 0 ? (
                          mentor.expertise.slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="slate">
                              {skill}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--text-secondary)]">
                            -
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={mentor.verified ? "green" : "orange"}>
                        {mentor.verified ? "Verified" : "Pending"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedMentor(mentor)}
                        >
                          Lihat Detail
                        </Button>
                        <VerifyTutorButton
                          tutorId={mentor.id}
                          verified={mentor.verified}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <ShieldCheck
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada pendaftar tutor
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Akun tutor baru yang memerlukan verifikasi akan tampil di sini.
            </p>
          </div>
        )}
      </Card>

      {/* Slide-over Detail Drawer */}
      {selectedMentor ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutor-detail-drawer-title"
        >
          <button
            type="button"
            aria-label="Tutup detail tutor"
            onClick={() => setSelectedMentor(null)}
            className="absolute inset-0 bg-black/50 transition-opacity duration-200"
          />

          <div className="relative flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-md transition-transform duration-200 ease-out">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div>
                <h2
                  id="tutor-detail-drawer-title"
                  className="text-base font-bold text-[var(--text-primary)]"
                >
                  Detail Profil Tutor
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tinjau kualifikasi sebelum verifikasi
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Tutup drawer"
                onClick={() => setSelectedMentor(null)}
              >
                <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              <div className="flex items-start gap-4">
                {selectedMentor.avatarUrl ? (
                  <Image
                    src={selectedMentor.avatarUrl}
                    alt={selectedMentor.name}
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-xl border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-subtle)] text-xl font-bold text-[var(--accent)]">
                    {selectedMentor.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      {selectedMentor.name}
                    </h3>
                    <Badge
                      variant={selectedMentor.verified ? "green" : "orange"}
                    >
                      {selectedMentor.verified ? "Verified" : "Pending"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--accent)]">
                    {selectedMentor.headline}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm">
                <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
                  <Mail
                    className="size-4 shrink-0 text-[var(--text-secondary)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate">{selectedMentor.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
                  <GraduationCap
                    className="size-4 shrink-0 text-[var(--text-secondary)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    {selectedMentor.institution || "Institusi belum diisi"}
                    {selectedMentor.major ? ` · ${selectedMentor.major}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                  <CalendarDays
                    className="size-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    Bergabung {formatJoinDate(selectedMentor.createdAt)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                    <BookOpen
                      className="size-4 text-[var(--accent)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Total Course
                  </div>
                  <p className="mt-1.5 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                    {selectedMentor.coursesCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                    <CalendarDays
                      className="size-4 text-[var(--accent)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Total Jadwal
                  </div>
                  <p className="mt-1.5 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                    {selectedMentor.schedulesCount}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[var(--text-secondary)]">
                  Bio / Deskripsi
                </h4>
                <p className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm leading-relaxed text-[var(--text-primary)]">
                  {selectedMentor.bio || "Belum ada deskripsi bio."}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[var(--text-secondary)]">
                  Bidang Keahlian
                </h4>
                {selectedMentor.expertise.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedMentor.expertise.map((skill) => (
                      <Badge key={skill} variant="slate">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Belum ada keahlian yang ditambahkan.
                  </p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3 border-t border-[var(--border)] px-6 py-4">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setSelectedMentor(null)}
              >
                Tutup
              </Button>
              <Button
                className="flex-1"
                disabled={
                  selectedMentor.verified || verifyingId === selectedMentor.id
                }
                onClick={() => handleVerifyInDrawer(selectedMentor.id)}
              >
                {verifyingId === selectedMentor.id ? (
                  <Loader2
                    className="size-4 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <ShieldCheck
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                {selectedMentor.verified ? "Sudah Verified" : "Verifikasi Tutor"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
