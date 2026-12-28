"use client";

import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  Clock,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Settings,
  Tags,
  Users,
} from "lucide-react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
    { label: "Kategori", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Mentors", href: "/dashboard/admin/mentors", icon: Users },
    { label: "Quizzes", href: "/dashboard/admin/quizzes", icon: CircleHelp },
  ],
};

const pendingTutorNavItems = [
  { label: "Status Verifikasi", href: "/dashboard/tutor/pending", icon: Clock },
  { label: "Pengaturan Profil", href: "/dashboard/settings", icon: Settings },
];

const roleGroupLabel = {
  LEARNER: "Ruang Belajar",
  TUTOR: "Ruang Tutor",
  ADMIN: "Administrasi",
};

export function DashboardSidebar({
  user,
  mobile = false,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: {
  user: CurrentUser;
  mobile?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isCollapsed = !mobile && collapsed;
  const isPendingTutor =
    user.role === "TUTOR" && pathname === "/dashboard/tutor/pending";
  const navItems = isPendingTutor
    ? pendingTutorNavItems
    : navItemsByRole[user.role];

  return (
    <aside
      className={cn(
        "shrink-0 border-r border-[var(--border)] bg-[var(--surface)] transition-[width] duration-200 ease-out",
        mobile
          ? "flex h-full w-64 flex-col"
          : cn("hidden lg:flex lg:flex-col", isCollapsed ? "w-[60px]" : "w-56"),
      )}
    >
      {/* Sidebar Header: Brand + Toggle button inside sidebar (ChatGPT-style) */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-[var(--border)]",
          isCollapsed ? "justify-center px-2" : "justify-between px-3.5",
        )}
      >
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Buka sidebar"
            aria-expanded={false}
            title="Buka sidebar"
            className="group relative flex size-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Image
              src="/logo/pitutor.png"
              alt=""
              width={28}
              height={28}
              priority
              aria-hidden="true"
              className="size-7 object-contain transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
            />
            <PanelLeft
              className="absolute size-5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        ) : (
          <>
            <div className="inline-flex min-w-0 items-center gap-1.5 overflow-hidden">
              <Image
                src="/logo/pitutor.png"
                alt="Pitutor"
                width={28}
                height={28}
                priority
                className="size-7 shrink-0 object-contain"
              />
              <span className="truncate whitespace-nowrap text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Pitutor
              </span>
            </div>

            {!mobile && onToggleCollapse ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Tutup sidebar"
                aria-expanded={true}
                title="Tutup sidebar"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
              >
                <PanelLeft
                  className="size-[18px]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            ) : null}
          </>
        )}
      </div>

      {/* Navigation */}
      <nav
        className={cn(
          "flex flex-1 flex-col gap-1 py-4",
          isCollapsed ? "items-center px-2" : "px-2.5",
        )}
        aria-label="Navigasi utama"
      >
        {!isCollapsed && navItems.length > 0 && (
          <p className="mb-1.5 whitespace-nowrap px-2.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            {isPendingTutor ? "Akun Tutor" : roleGroupLabel[user.role]}
          </p>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.label === "Dashboard" || isPendingTutor
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={isCollapsed ? item.label : undefined}
              aria-label={isCollapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex items-center rounded-lg text-sm transition-colors duration-150",
                isCollapsed
                  ? "size-10 justify-center"
                  : "h-10 gap-2.5 px-2.5 py-2",
                isActive
                  ? "bg-[var(--accent-subtle)] font-semibold text-[var(--accent)]"
                  : "font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
              )}
            >
              {isActive && !isCollapsed && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2 left-0 w-0.5 rounded-r-full bg-[var(--accent)]"
                />
              )}
              <Icon
                className={cn(
                  "size-[18px] shrink-0",
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-secondary)]",
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {!isCollapsed && (
                <span className="truncate whitespace-nowrap">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Logout */}
      <div
        className={cn(
          "mt-auto border-t border-[var(--border)]",
          isCollapsed ? "flex justify-center p-2" : "p-2.5",
        )}
      >
        <button
          type="button"
          title={isCollapsed ? "Keluar" : undefined}
          aria-label="Keluar"
          onClick={() => {
            onNavigate?.();
            void signOut({ callbackUrl: "/" });
          }}
          className={cn(
            "flex items-center rounded-lg text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--danger-subtle)] hover:text-[var(--danger)]",
            isCollapsed
              ? "size-10 justify-center"
              : "h-10 w-full gap-2.5 px-2.5 py-2 text-left",
          )}
        >
          <LogOut
            className="size-[18px] shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {!isCollapsed && <span className="whitespace-nowrap">Keluar</span>}
        </button>
      </div>
    </aside>
  );
}
