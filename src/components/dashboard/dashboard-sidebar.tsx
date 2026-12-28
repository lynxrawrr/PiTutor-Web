"use client";

import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { PitutorLogo } from "@/components/common/pitutor-logo";
import type { CurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const navItemsByRole = {
  LEARNER: [
    { label: "Dashboard", href: "/dashboard/learner", icon: LayoutDashboard },
    { label: "Courses", href: "/dashboard/learner/courses", icon: BookOpen },
    { label: "Mentoring", href: "/dashboard/learner/mentoring", icon: Users },
    { label: "Bank Soal", href: "/dashboard/learner/quizzes", icon: CircleHelp },
  ],
  TUTOR: [
    { label: "Dashboard", href: "/dashboard/tutor", icon: LayoutDashboard },
    { label: "My Courses", href: "/dashboard/tutor/courses", icon: BookOpen },
    {
      label: "Schedules",
      href: "/dashboard/tutor/schedules",
      icon: CalendarDays,
    },
    { label: "Bookings", href: "/dashboard/tutor/bookings", icon: Users },
  ],
  ADMIN: [
    { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Course Review", href: "/dashboard/admin/courses", icon: BookOpen },
    { label: "Mentors", href: "/dashboard/admin/mentors", icon: Users },
    { label: "Quizzes", href: "/dashboard/admin/quizzes", icon: CircleHelp },
  ],
};

const roleGroupLabel = {
  LEARNER: "Ruang Belajar",
  TUTOR: "Ruang Tutor",
  ADMIN: "Administrasi",
};

export function DashboardSidebar({
  user,
  mobile = false,
  onNavigate,
}: {
  user: CurrentUser;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isPendingTutor =
    user.role === "TUTOR" && pathname === "/dashboard/tutor/pending";
  const navItems = isPendingTutor ? [] : navItemsByRole[user.role];

  return (
    <aside
      className={cn(
        "w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)]",
        mobile ? "flex h-full flex-col" : "hidden lg:flex lg:flex-col",
      )}
    >
      <div className="flex h-16 items-center border-b border-[var(--border)] px-6">
        <PitutorLogo />
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-5" aria-label="Navigasi utama">
        {navItems.length > 0 && (
          <p className="mb-2 px-3 text-xs font-semibold text-[var(--text-secondary)]">
            {roleGroupLabel[user.role]}
          </p>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.label === "Dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                isActive
                  ? "bg-[var(--accent-subtle)] font-semibold text-[var(--accent)]"
                  : "font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[var(--accent)]"
                />
              )}
              <Icon
                className={cn(
                  "size-[18px] shrink-0",
                  isActive ? "text-[var(--accent)]" : "text-[var(--text-secondary)]",
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[var(--border)] p-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            void signOut({ callbackUrl: "/" });
          }}
          className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--danger-subtle)] hover:text-[var(--danger)]"
        >
          <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
