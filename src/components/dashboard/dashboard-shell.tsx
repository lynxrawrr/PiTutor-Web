"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { Button } from "@/components/ui/button";
import type { CurrentUser } from "@/lib/auth";

const SIDEBAR_STORAGE_KEY = "pitutor:sidebar-collapsed";
const SIDEBAR_CHANGE_EVENT = "pitutor:sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getServerSidebarSnapshot(): boolean {
  return false;
}

type DashboardShellProps = {
  user: CurrentUser;
  children: ReactNode;
};

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getServerSidebarSnapshot,
  );

  function toggleSidebar() {
    const nextValue = !collapsed;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextValue));
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
  }

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isLearningPage = pathname
    .split("/")
    .some((segment) => segment === "learn");

  if (isLearningPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--text-primary)]">
      <div className="flex min-h-screen">
        <DashboardSidebar
          user={user}
          collapsed={collapsed}
          onToggleCollapse={toggleSidebar}
        />
        <div className="min-w-0 flex-1">
          <DashboardTopbar
            user={user}
            onMenuClick={() => setMobileOpen(true)}
          />
          <main className="w-full px-6 py-8 md:px-10">{children}</main>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Tutup navigasi"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-64 border-r border-[var(--border)] bg-[var(--surface)] shadow-md">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2.5 top-2.5 z-10 min-h-10 min-w-10"
              aria-label="Tutup navigasi"
              onClick={() => setMobileOpen(false)}
            >
              <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <DashboardSidebar
              user={user}
              mobile
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
