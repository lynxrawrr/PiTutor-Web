import { ArrowLeft, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BookingFlow } from "@/components/mentoring/booking-flow";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getMentorProfile } from "@/lib/queries/mentoring.queries";

export default async function MentorProfilePage({
  params,
}: {
  params: Promise<{ mentorId: string }>;
}) {
  const { mentorId } = await params;
  const mentor = await getMentorProfile(mentorId);
  const hasRating = mentor.rating > 0 && mentor.totalSessions > 0;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/learner/mentoring"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke daftar mentor
      </Link>

      <section className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card className="p-6 text-center">
          {mentor.avatarUrl ? (
            <Image
              className="mx-auto size-24 rounded-xl border border-[var(--border)] object-cover"
              src={mentor.avatarUrl}
              alt={mentor.name}
              width={96}
              height={96}
            />
          ) : (
            <div className="mx-auto flex size-24 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--accent-subtle)] text-2xl font-bold text-[var(--accent)]">
              {mentor.name.charAt(0).toUpperCase()}
            </div>
          )}

          <h1 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
            {mentor.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--accent)]">
            {mentor.headline}
          </p>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] tabular-nums">
            {hasRating ? (
              <>
                <Star
                  className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                  aria-hidden="true"
                />
                {mentor.rating.toFixed(1)} ({mentor.totalSessions} sesi)
              </>
            ) : (
              <span className="font-sans text-[var(--text-secondary)]">
                Belum ada ulasan
              </span>
            )}
          </div>

          <p className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-left text-sm leading-relaxed text-[var(--text-secondary)]">
            {mentor.bio}
          </p>

          {mentor.expertise.length > 0 ? (
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {mentor.expertise.map((skill) => (
                <Badge key={skill} variant="slate">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : null}
        </Card>

        <BookingFlow mentor={mentor} />
      </section>
    </div>
  );
}
