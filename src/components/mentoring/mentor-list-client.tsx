"use client";

import { CalendarDays, Search, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageToolbar } from "@/components/common/page-toolbar";
import { LearnerBookingsPanel } from "@/components/mentoring/learner-bookings-panel";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMentors } from "@/hooks/use-mentoring";

export function MentorListClient() {
  const [search, setSearch] = useState("");
  const { data: mentors = [], isLoading, isError } = useMentors();

  const filteredMentors = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return mentors.filter((mentor) =>
      `${mentor.name} ${mentor.headline} ${mentor.bio} ${mentor.expertise.join(" ")}`
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [mentors, search]);

  return (
    <div className="space-y-6">
      <LearnerBookingsPanel />

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Cari Mentor
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Pilih tutor terverifikasi untuk sesi diskusi 1-on-1.
          </p>
        </div>
        <PageToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Nama mentor, keahlian, atau mata kuliah..."
        />
      </div>

      {isError ? <ErrorState message="Data mentor gagal dimuat." /> : null}

      {isLoading ? (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="p-5">
              <div className="flex gap-4">
                <Skeleton className="size-16 rounded-xl" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-5 w-3/5" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
              <Skeleton className="mt-5 h-14 w-full" />
            </Card>
          ))}
        </section>
      ) : null}

      {!isLoading && filteredMentors.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Mentor tidak ditemukan"
          description="Coba kata kunci nama, bidang keahlian, atau mata kuliah lain."
        />
      ) : null}

      {!isLoading && filteredMentors.length > 0 ? (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredMentors.map((mentor) => {
            const hasRating = mentor.rating > 0 && mentor.totalSessions > 0;

            return (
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
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-semibold text-[var(--text-primary)]">
                      {mentor.name}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[var(--accent)]">
                      {mentor.headline}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] tabular-nums">
                      {hasRating ? (
                        <span className="inline-flex items-center gap-1">
                          <Star
                            className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                            aria-hidden="true"
                          />
                          {mentor.rating.toFixed(1)} ({mentor.totalSessions})
                        </span>
                      ) : (
                        <span className="font-sans text-xs font-medium text-[var(--text-secondary)]">
                          Belum ada ulasan
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays
                          className="size-3.5 text-[var(--accent)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {mentor.schedules.length} slot
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {mentor.bio}
                </p>

                {mentor.expertise.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {mentor.expertise.map((skill) => (
                      <Badge key={skill} variant="slate">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                      {mentor.hourlyRate > 0 ? (
                        <>
                          Rp {Math.round(mentor.hourlyRate / 1000)}rb
                          <span className="font-sans text-xs font-normal text-[var(--text-secondary)]">
                            {" "}
                            / jam
                          </span>
                        </>
                      ) : (
                        <span className="font-sans text-sm font-semibold text-[var(--success)]">
                          Gratis
                        </span>
                      )}
                    </p>
                    <Link
                      href={`/dashboard/learner/mentoring/${mentor.id}`}
                      className={buttonVariants({
                        variant: "secondary",
                        size: "sm",
                      })}
                    >
                      Lihat & Booking
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>
      ) : null}
    </div>
  );
}
