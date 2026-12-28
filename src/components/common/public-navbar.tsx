"use client";

import Image from "next/image";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PublicNavbarProps = {
  activePath?: "/" | "/courses" | "/mentors";
  initialQuery?: string;
};

export function PublicNavbar({
  activePath = "/",
  initialQuery = "",
}: PublicNavbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/courses?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/courses");
    }
  }

  function handleClear() {
    setQuery("");
    if (activePath === "/courses") {
      router.push("/courses");
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="Beranda Pitutor"
            className="inline-flex shrink-0 items-center gap-1.5"
          >
            <Image
              src="/logo/pitutor.png"
              alt="Pitutor"
              width={32}
              height={32}
              priority
              className="size-8 shrink-0 object-contain"
            />
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Pitutor
            </span>
          </Link>

          <nav
            aria-label="Navigasi publik"
            className="hidden items-center gap-5 lg:flex"
          >
            <Link
              href="/courses"
              aria-current={activePath === "/courses" ? "page" : undefined}
              className={cn(
                "text-sm transition-colors duration-150",
                activePath === "/courses"
                  ? "font-semibold text-[var(--accent)]"
                  : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              Eksplorasi Course
            </Link>
            <Link
              href="/mentors"
              aria-current={activePath === "/mentors" ? "page" : undefined}
              className={cn(
                "text-sm transition-colors duration-150",
                activePath === "/mentors"
                  ? "font-semibold text-[var(--accent)]"
                  : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              Mentor
            </Link>
          </nav>
        </div>

        {/* Functional Search Bar */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden max-w-md flex-1 md:block"
        >
          <label htmlFor="public-course-search" className="sr-only">
            Cari mata kuliah, topik, atau tutor
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 size-4 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="public-course-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari mata kuliah, topik, atau tutor..."
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] pl-10 pr-9 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
            />
            {query ? (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={handleClear}
                className="absolute right-2.5 rounded-md p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </form>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />
          <Link
            href="/sign-in"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "hidden sm:inline-flex",
            })}
          >
            Masuk
          </Link>
          <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
            Daftar Gratis
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 md:hidden">
        <form onSubmit={handleSearch} role="search" className="relative flex items-center">
          <label htmlFor="public-course-search-mobile" className="sr-only">
            Cari mata kuliah, topik, atau tutor
          </label>
          <Search
            className="pointer-events-none absolute left-3 size-4 text-[var(--text-secondary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id="public-course-search-mobile"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari mata kuliah, topik, atau tutor..."
            className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] pl-9 pr-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:bg-[var(--surface)]"
          />
        </form>
      </div>
    </header>
  );
}
