"use client";

import { BookOpen, Clock3, Search, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageToolbar } from "@/components/common/page-toolbar";
import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourses } from "@/hooks/use-courses";
import { cn } from "@/lib/utils";
import type { CourseDto } from "@/types/dtos";

const levelLabel: Record<CourseDto["level"], string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

type CourseCatalogClientProps = {
  categories: string[];
};

export function CourseCatalogClient({ categories }: CourseCatalogClientProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const { data: courses = [], isLoading, isError } = useCourses();

  const filterCategories = useMemo(
    () => ["Semua", ...categories],
    [categories],
  );

  const filteredCourses = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return courses.filter((course) => {
      const matchesSearch =
        `${course.title} ${course.description} ${course.category} ${course.tutorName}`
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesCategory =
        selectedCategory === "Semua" || course.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Katalog Course
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Temukan materi kuliah sesuai kebutuhan semester Anda.
          </p>
        </div>
        <PageToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari judul, kategori, atau tutor..."
        />
      </div>

      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Filter kategori course"
      >
        {filterCategories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "min-h-10 shrink-0 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {isError ? <ErrorState message="Katalog course gagal dimuat." /> : null}

      {isLoading ? (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-10 w-full" />
              </div>
            </Card>
          ))}
        </section>
      ) : null}

      {!isLoading && filteredCourses.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Course tidak ditemukan"
          description="Coba kata kunci atau kategori lain untuk menampilkan materi."
        />
      ) : null}

      {!isLoading && filteredCourses.length > 0 ? (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              href={`/dashboard/learner/courses/${course.slug}`}
              className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Card className="flex h-full flex-col overflow-hidden transition-colors duration-150 group-hover:border-[var(--accent)]">
                <CourseThumbnail
                  title={course.title}
                  category={course.category}
                  level={levelLabel[course.level]}
                  thumbnailUrl={course.thumbnailUrl}
                  sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{course.category}</Badge>
                    {course.reviews > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                        <Star
                          className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                          aria-hidden="true"
                        />
                        {course.rating.toFixed(1)} ({course.reviews})
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Course baru
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 line-clamp-2 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    Oleh {course.tutorName}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {course.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs text-[var(--text-secondary)] tabular-nums">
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
                          className="size-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        {course.duration} jam
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}
