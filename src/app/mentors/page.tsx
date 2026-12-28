import { CalendarDays, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { PublicNavbar } from "@/components/common/public-navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getMentorList } from "@/lib/queries/mentoring.queries";

export const dynamic = "force-dynamic";

export default async function PublicMentorsPage() {
  const mentors = await getMentorList();

  return (
    <div className="min-h-screen bg-white text-[var(--text-primary)] dark:bg-[#111315]">
      <PublicNavbar activePath="/mentors" />

      <section className="border-b border-[var(--border)] bg-[#F4F7F6] dark:bg-[#161A1E]">
        <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
          <p className="text-sm font-semibold text-[var(--accent)]">
            Mentoring 1-on-1
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Mentor Mahasiswa Terverifikasi
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Temukan tutor sesuai bidang mata kuliah yang Anda butuhkan. Booking
            slot mentoring tersedia setelah masuk sebagai learner.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        {mentors.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mentors.map((mentor) => (
              <Card key={mentor.id} className="flex flex-col p-5">
                <div className="flex items-start gap-4">
                  {mentor.avatarUrl ? (
                    <Image
                      className="size-16 shrink-0 rounded-xl border border-[var(--border)] object-cover"
                      src={mentor.avatarUrl}
                      alt={mentor.name}
                      width={64}
                      height={64}
                    />
                  ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-subtle)] text-xl font-semibold text-[var(--accent)]">
                      {mentor.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-[var(--text-primary)]">
                      {mentor.name}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium text-[var(--accent)]">
                      {mentor.headline}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                      {mentor.rating > 0 && mentor.totalSessions > 0 ? (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star
                            className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                            aria-hidden="true"
                          />
                          {mentor.rating.toFixed(1)} ({mentor.totalSessions})
                        </span>
                      ) : (
                        <span className="font-medium text-[var(--text-secondary)]">
                          Belum ada ulasan
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <CalendarDays
                          className="size-3.5 text-[var(--accent)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {mentor.schedules.length} slot tersedia
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {mentor.bio}
                </p>

                {mentor.expertise.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {mentor.expertise.map((skill) => (
                      <Badge key={skill} variant="slate">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}

                {mentor.schedules.length > 0 && (
                  <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">
                      Slot terdekat:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mentor.schedules.slice(0, 2).map((slot) => (
                        <span
                          key={slot.id}
                          className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] text-[var(--text-primary)] tabular-nums"
                        >
                          {slot.day} · {slot.time}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-auto pt-5">
                  <Link
                    href="/sign-in"
                    className={buttonVariants({
                      variant: "secondary",
                      className: "w-full",
                    })}
                  >
                    Masuk untuk Booking Sesi
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed p-10 text-center">
            <Users
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Belum ada mentor yang terverifikasi
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Mentor akan muncul di sini setelah profil tutor disetujui oleh
              admin.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
                Daftar sebagai Tutor
              </Link>
              <Link
                href="/"
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Kembali ke Beranda
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
