import { BookOpen, Clock3, Star } from "lucide-react";
import Link from "next/link";

import { PublicNavbar } from "@/components/common/public-navbar";
import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getActiveCategoryNames } from "@/lib/queries/category.queries";
import { getCourseList } from "@/lib/queries/course.queries";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const levelLabel = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

type PublicCoursesPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function PublicCoursesPage({
  searchParams,
}: PublicCoursesPageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const activeCategory = (params.category ?? "").trim();

  const [allCourses, activeCategories] = await Promise.all([
    getCourseList(),
    getActiveCategoryNames(),
  ]);
  const categories =
    activeCategories.length > 0
      ? activeCategories
      : Array.from(new Set(allCourses.map((c) => c.category)));

  const normalizedQuery = query.toLowerCase();
  const filteredCourses = allCourses.filter((course) => {
    const matchesCategory =
      !activeCategory || course.category === activeCategory;
    const matchesQuery =
      !normalizedQuery ||
      `${course.title} ${course.description} ${course.category} ${course.tutorName}`
        .toLowerCase()
        .includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-white text-[var(--text-primary)] dark:bg-[#111315]">
      <PublicNavbar activePath="/courses" initialQuery={query} />

      <section className="border-b border-[var(--border)] bg-[#F4F7F6] dark:bg-[#161A1E]">
        <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
          <p className="text-sm font-semibold text-[var(--accent)]">
            Katalog Course
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {query
              ? `Hasil pencarian untuk "${query}"`
              : "Eksplorasi Course Kuliah"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Telusuri course yang sudah disetujui dan dipublikasikan. Enroll,
            pelacakan progres, dan akses penuh lesson tersedia setelah masuk
            sebagai learner.
          </p>

          {categories.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Link
                href={query ? `/courses?q=${encodeURIComponent(query)}` : "/courses"}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  !activeCategory
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                Semua ({allCourses.length})
              </Link>
              {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                const href = query
                  ? `/courses?q=${encodeURIComponent(query)}&category=${encodeURIComponent(cat)}`
                  : `/courses?category=${encodeURIComponent(cat)}`;
                return (
                  <Link
                    key={cat}
                    href={href}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      isSelected
                        ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                    )}
                  >
                    {cat}
                  </Link>
                );
              })}
              {(query || activeCategory) && (
                <Link
                  href="/courses"
                  className="ml-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Reset filter
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <p className="mb-6 text-xs text-[var(--text-secondary)] tabular-nums">
          Menampilkan {filteredCourses.length} dari {allCourses.length} course
        </p>

        {filteredCourses.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <Card key={course.id} className="flex flex-col overflow-hidden">
                <CourseThumbnail
                  title={course.title}
                  category={course.category}
                  level={levelLabel[course.level]}
                  thumbnailUrl={course.thumbnailUrl}
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="green">{course.category}</Badge>
                    {course.reviews > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] tabular-nums">
                        <Star
                          className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                          aria-hidden="true"
                        />
                        {course.rating.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                        {levelLabel[course.level]}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    Oleh {course.tutorName}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {course.description}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="flex items-center gap-4 border-t border-[var(--border)] pt-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen
                          className="size-3.5 text-[var(--accent)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {course.lessons.length} lesson
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3
                          className="size-3.5 text-[var(--text-secondary)]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {course.duration} jam
                      </span>
                    </div>
                    <Link
                      href="/sign-in"
                      className={buttonVariants({ className: "mt-4 w-full" })}
                    >
                      Masuk untuk Enroll
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed p-10 text-center">
            <BookOpen
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              {query || activeCategory
                ? "Tidak ada course yang cocok dengan pencarian Anda"
                : "Belum ada course yang dipublikasikan"}
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {query || activeCategory
                ? "Coba kata kunci mata kuliah lain atau reset filter kategori."
                : "Course baru akan muncul di sini setelah diajukan tutor dan disetujui admin."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {query || activeCategory ? (
                <Link
                  href="/courses"
                  className={buttonVariants({ size: "sm" })}
                >
                  Lihat Semua Course
                </Link>
              ) : (
                <Link
                  href="/sign-up"
                  className={buttonVariants({ size: "sm" })}
                >
                  Daftar Akun
                </Link>
              )}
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
