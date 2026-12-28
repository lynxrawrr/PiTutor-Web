"use client";

import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleHelp,
  Clock3,
  GraduationCap,
  Star,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PublicNavbar } from "@/components/common/public-navbar";
import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CourseDto, MentorDto, QuizDto } from "@/types/dtos";

const popularTopics = [
  "Struktur Data",
  "Basis Data",
  "Pemrograman Web",
  "Kalkulus",
  "Jaringan Komputer",
];

const levelLabel: Record<CourseDto["level"], string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

const levelBadgeVariant: Record<CourseDto["level"], "green" | "blue" | "orange"> = {
  BEGINNER: "green",
  INTERMEDIATE: "blue",
  ADVANCED: "orange",
};

type LandingClientProps = {
  courses: CourseDto[];
  featuredMentors: MentorDto[];
  quizHighlights: QuizDto[];
  activeCategories?: string[];
};

export default function LandingClient({
  courses,
  featuredMentors,
  quizHighlights,
  activeCategories = [],
}: LandingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedLevel, setSelectedLevel] = useState<"ALL" | CourseDto["level"]>("ALL");

  const categories = useMemo(() => {
    const source =
      activeCategories.length > 0
        ? activeCategories
        : Array.from(new Set(courses.map((course) => course.category)));
    return ["Semua", ...source];
  }, [activeCategories, courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchCategory =
        selectedCategory === "Semua" || course.category === selectedCategory;
      const matchLevel =
        selectedLevel === "ALL" || course.level === selectedLevel;
      return matchCategory && matchLevel;
    });
  }, [courses, selectedCategory, selectedLevel]);

  const heroCourse = courses[0] ?? null;
  const heroMentor = featuredMentors[0] ?? null;

  return (
    <div className="min-h-screen bg-white text-[var(--text-primary)] dark:bg-[#111315]">
      <PublicNavbar activePath="/" />

      <main>
        {/* Hero Banner: Compact Course-First Marketplace Banner */}
        <section className="border-b border-[var(--border)] bg-[#F4F7F6] dark:bg-[#161A1E]">
          <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Direct Headline + CTAs + Popular Topics */}
              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-[var(--accent)]">
                  Course Marketplace & Mentoring Mahasiswa
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                  Pelajari mata kuliah kampus langsung dari mahasiswa yang sudah menguasainya.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                  Akses video course terstruktur per pertemuan, pesan sesi
                  mentoring 1-on-1 untuk bahas tugas, dan latih persiapan ujian
                  di bank soal.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/sign-up"
                    className={buttonVariants({ size: "lg" })}
                  >
                    Mulai Belajar Gratis
                    <ArrowRight
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/mentors"
                    className={buttonVariants({
                      variant: "secondary",
                      size: "lg",
                    })}
                  >
                    Cari Mentor 1-on-1
                  </Link>
                </div>

                {/* Popular Topic Chips */}
                <div className="mt-7">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    Topik populer:
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {popularTopics.map((topic) => (
                      <Link
                        key={topic}
                        href={`/courses?q=${encodeURIComponent(topic)}`}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] hover:text-[var(--accent)]"
                      >
                        {topic}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Real Featured Course Card + Mini Mentor Card */}
              <div className="space-y-3 lg:col-span-5">
                {heroCourse ? (
                  <Card className="overflow-hidden">
                    <CourseThumbnail
                      title={heroCourse.title}
                      category={heroCourse.category}
                      level={levelLabel[heroCourse.level]}
                      thumbnailUrl={heroCourse.thumbnailUrl}
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      priority
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={levelBadgeVariant[heroCourse.level]}>
                          {levelLabel[heroCourse.level]}
                        </Badge>
                        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                          {heroCourse.lessons.length} lesson · {heroCourse.duration} jam
                        </span>
                      </div>
                      <h2 className="mt-2.5 line-clamp-1 text-base font-semibold text-[var(--text-primary)]">
                        {heroCourse.title}
                      </h2>
                      <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                        <span>Tutor: {heroCourse.tutorName}</span>
                        <Link
                          href={`/courses?q=${encodeURIComponent(heroCourse.title)}`}
                          className="font-semibold text-[var(--accent)] hover:underline"
                        >
                          Lihat silabus
                        </Link>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Card className="overflow-hidden">
                    <CourseThumbnail
                      title="Struktur Data & Algoritma Praktis"
                      category="Pemrograman"
                      level="Intermediate"
                    />
                    <div className="p-4">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        Katalog Course Pitutor
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Video embed per pertemuan dilengkapi modul PDF dan
                        pelacakan progres.
                      </p>
                    </div>
                  </Card>
                )}

                {/* Mini Mentor 1-on-1 Card */}
                <Card className="flex items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {heroMentor?.avatarUrl ? (
                      <Image
                        src={heroMentor.avatarUrl}
                        alt={heroMentor.name}
                        width={44}
                        height={44}
                        className="size-11 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                      />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-subtle)] text-sm font-semibold text-[var(--accent)]">
                        {heroMentor ? heroMentor.name.charAt(0).toUpperCase() : "M"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {heroMentor ? heroMentor.name : "Mentoring 1-on-1"}
                      </p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {heroMentor
                          ? heroMentor.headline
                          : "Pilih jadwal tutor terverifikasi"}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                      <CalendarDays
                        className="size-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      {heroMentor && heroMentor.schedules[0]
                        ? heroMentor.schedules[0].time
                        : "Slot aktif"}
                    </span>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Katalog Course Pilihan (Interactive Category & Level Tabs) */}
        <section className="bg-white py-14 dark:bg-[#111315] md:py-16">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Katalog Course Pilihan
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Pilih kategori atau level untuk menemukan materi kuliah yang
                  sesuai dengan semester Anda.
                </p>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Lihat semua course
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Category & Level Filter Controls */}
            <div className="mt-6 flex flex-col gap-3 border-b border-[var(--border)] pb-4 md:flex-row md:items-center md:justify-between">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filter kategori course"
              >
                {categories.map((category) => {
                  const isSelected = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCategory(category)}
                      className={cn(
                        "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                        isSelected
                          ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { value: "ALL", label: "Semua Level" },
                    { value: "BEGINNER", label: "Beginner" },
                    { value: "INTERMEDIATE", label: "Intermediate" },
                    { value: "ADVANCED", label: "Advanced" },
                  ] as const
                ).map((item) => {
                  const isActive = selectedLevel === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedLevel(item.value)}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150",
                        isActive
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Course Grid */}
            {filteredCourses.length > 0 ? (
              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.slice(0, 6).map((course) => (
                  <Card
                    key={course.id}
                    className="flex flex-col overflow-hidden transition-colors duration-150 hover:border-[var(--accent)]/60"
                  >
                    <CourseThumbnail
                      title={course.title}
                      category={course.category}
                      level={levelLabel[course.level]}
                      thumbnailUrl={course.thumbnailUrl}
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={levelBadgeVariant[course.level]}>
                          {levelLabel[course.level]}
                        </Badge>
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
                            Course terbit
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 line-clamp-2 text-base font-semibold text-[var(--text-primary)]">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                        Oleh {course.tutorName}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {course.description}
                      </p>

                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs">
                          <span className="inline-flex items-center gap-3 text-[var(--text-secondary)] tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <BookOpen
                                className="size-3.5 text-[var(--accent)]"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              {course.lessons.length} lesson
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock3
                                className="size-3.5 text-[var(--text-secondary)]"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              {course.duration} jam
                            </span>
                          </span>
                          <Link
                            href="/sign-in"
                            className="font-semibold text-[var(--accent)] hover:underline"
                          >
                            Pelajari
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="mt-7 border-dashed p-10 text-center">
                <BookOpen
                  className="mx-auto size-8 text-[var(--text-secondary)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Tidak ada course untuk kombinasi filter ini
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Coba pilih kategori atau level lain untuk melihat materi yang
                  tersedia.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Semua");
                    setSelectedLevel("ALL");
                  }}
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                    className: "mt-4",
                  })}
                >
                  Reset Filter
                </button>
              </Card>
            )}
          </div>
        </section>

        {/* Section 2: Mentoring 1-on-1 dengan Tutor Mahasiswa */}
        <section className="border-y border-[var(--border)] bg-[#F4F7F6] py-14 dark:bg-[#161A1E] md:py-16">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Mentoring 1-on-1 dengan Tutor Mahasiswa
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Diskusikan tugas, bug kode, atau persiapan ujian bersama tutor
                  yang sudah diverifikasi admin.
                </p>
              </div>
              <Link
                href="/mentors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Lihat semua mentor
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {featuredMentors.length > 0 ? (
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featuredMentors.map((mentor) => (
                  <Card key={mentor.id} className="flex flex-col p-5">
                    <div className="flex items-center gap-3">
                      {mentor.avatarUrl ? (
                        <Image
                          src={mentor.avatarUrl}
                          alt={mentor.name}
                          width={48}
                          height={48}
                          className="size-12 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                        />
                      ) : (
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent-subtle)] text-base font-semibold text-[var(--accent)]">
                          {mentor.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {mentor.name}
                        </h3>
                        <p className="truncate text-xs text-[var(--accent)]">
                          {mentor.headline}
                        </p>
                      </div>
                    </div>

                    {mentor.expertise.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {mentor.expertise.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="slate">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <CalendarDays
                            className="size-3.5 text-[var(--accent)]"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {mentor.schedules.length} slot tersedia
                        </span>
                        {mentor.rating > 0 && mentor.totalSessions > 0 ? (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star
                              className="size-3.5 fill-[var(--warning)] text-[var(--warning)]"
                              aria-hidden="true"
                            />
                            {mentor.rating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                            Belum ada ulasan
                          </span>
                        )}
                      </div>
                      <Link
                        href="/mentors"
                        className={buttonVariants({
                          variant: "secondary",
                          size: "sm",
                          className: "mt-3 w-full",
                        })}
                      >
                        Lihat Profil & Jadwal
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="mt-7 border-dashed p-10 text-center">
                <Users
                  className="mx-auto size-8 text-[var(--text-secondary)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  Belum ada mentor terverifikasi
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Tutor akan tampil di sini setelah profilnya disetujui admin.
                </p>
              </Card>
            )}
          </div>
        </section>

        {/* Section 3: Latihan Bank Soal & Kuis + Dual CTA Banner ("Jadi Tutor") */}
        <section className="bg-white py-14 dark:bg-[#111315] md:py-16">
          <div className="mx-auto max-w-7xl space-y-10 px-5 md:px-8">
            {/* Quiz Highlights */}
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                    Latihan Bank Soal & Kuis Kampus
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    Uji kesiapan UTS dan UAS dengan kuis pilihan ganda berwaktu
                    dan pembahasan jawaban otomatis.
                  </p>
                </div>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  Masuk untuk kerjakan kuis
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {quizHighlights.length > 0 ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {quizHighlights.map((quiz) => (
                    <Card key={quiz.id} className="flex flex-col p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Badge>{quiz.category}</Badge>
                        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                          {quiz.timeLimit} menit
                        </span>
                      </div>
                      <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-[var(--text-primary)]">
                        {quiz.title}
                      </h3>
                      <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <CircleHelp
                            className="size-3.5 text-[var(--accent)]"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {quiz.totalQuestions} soal
                        </span>
                        <span className="font-medium">{quiz.difficulty}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="mt-6 border-dashed p-8 text-center text-sm text-[var(--text-secondary)]">
                  Bank soal akan muncul di sini setelah kuis ditambahkan di
                  dashboard.
                </Card>
              )}
            </div>

            {/* Dual CTA Banner: Become a Tutor */}
            <div className="grid items-center gap-6 rounded-xl border border-[#0F766E] bg-[#0F766E] p-7 text-white dark:border-[#2DD4BF]/30 dark:bg-[#112A27] md:grid-cols-12 md:p-9">
              <div className="md:col-span-8">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#CCFBF1] dark:text-[#2DD4BF]">
                  <GraduationCap
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Program Tutor Mahasiswa</span>
                </div>
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Punya pemahaman kuat di mata kuliah tertentu? Daftar jadi Tutor Pitutor.
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#E6FFFA] dark:text-[#D4D4D8]">
                  Susun video course dari materi yang Anda kuasai, buka slot
                  mentoring 1-on-1 sesuai jadwal kuliah Anda, dan bantu adik
                  tingkat memahami topik yang sulit.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
                <Link
                  href="/sign-up"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#F0FDFA] dark:bg-[#2DD4BF] dark:text-[#111315] dark:hover:bg-[#5EEAD4]"
                >
                  Daftar Jadi Tutor
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Lihat Katalog
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Marketplace Footer */}
      <footer className="border-t border-[var(--border)] bg-[#F4F7F6] py-12 dark:bg-[#161A1E]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="inline-flex items-center gap-1.5">
                <Image
                  src="/logo/pitutor.png"
                  alt="Pitutor"
                  width={32}
                  height={32}
                  className="size-8 shrink-0 object-contain"
                />
                <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  Pitutor
                </span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
                Platform belajar peer-to-peer mahasiswa untuk video course
                kampus, mentoring 1-on-1, dan latihan bank soal.
              </p>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Eksplorasi Topik
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {popularTopics.map((topic) => (
                  <li key={topic}>
                    <Link
                      href={`/courses?q=${encodeURIComponent(topic)}`}
                      className="transition-colors hover:text-[var(--text-primary)]"
                    >
                      {topic}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link
                    href="/courses"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Katalog Course
                  </Link>
                </li>
                <li>
                  <Link
                    href="/mentors"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Daftar Mentor 1-on-1
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Akun
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link
                    href="/sign-in"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sign-up"
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    Daftar Gratis
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-secondary)]">
            <p>{`© ${new Date().getFullYear()} Pitutor. Platform belajar oleh mahasiswa, untuk mahasiswa.`}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
