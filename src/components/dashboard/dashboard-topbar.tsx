"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell, LogOut, Menu, Settings, X } from "lucide-react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import type { CurrentUser } from "@/lib/auth";

type DashboardTopbarProps = {
  user: CurrentUser;
  onMenuClick?: () => void;
};

type Notification = {
  id: string;
  title: string;
  message: string;
  time: string;
};

const MAX_READ_NOTIFICATION_IDS = 100;
const READ_STORAGE_EVENT = "pitutor:notifications-read";

function getReadStorageKey(userId: string) {
  return `pitutor:read-notifications:${userId}`;
}

function subscribeReadNotifications(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(READ_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(READ_STORAGE_EVENT, callback);
  };
}

function parseReadIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .slice(-MAX_READ_NOTIFICATION_IDS);
  } catch {
    return [];
  }
}

function formatRelativeTime(isoTime: string) {
  const timestamp = Date.parse(isoTime);
  if (Number.isNaN(timestamp)) return "";
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (diffSeconds < 60) return "Baru saja";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} hari lalu`;
}

export function DashboardTopbar({ user, onMenuClick }: DashboardTopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const storageKey = getReadStorageKey(user.id);

  const rawReadIds = useSyncExternalStore(
    subscribeReadNotifications,
    () => {
      try {
        return window.localStorage.getItem(storageKey) ?? "[]";
      } catch {
        return "[]";
      }
    },
    () => "[]",
  );

  const readIds = useMemo(() => parseReadIds(rawReadIds), [rawReadIds]);

  const { data: rawNotifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await fetch("/api/notifications");
      if (!res.ok) return [];
      const payload = await res.json();
      return (payload.data ?? []) as Notification[];
    },
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  const notifications = useMemo(() => {
    const map = new Map<string, Notification>();
    for (const item of rawNotifications) {
      map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [rawNotifications]);

  const readIdSet = useMemo(() => new Set(readIds), [readIds]);
  const unreadCount = useMemo(
    () => notifications.filter((item) => !readIdSet.has(item.id)).length,
    [notifications, readIdSet],
  );

  function markAllNotificationsRead() {
    if (notifications.length === 0) return;
    const merged = Array.from(
      new Set([...readIds, ...notifications.map((item) => item.id)]),
    ).slice(-MAX_READ_NOTIFICATION_IDS);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(merged));
      window.dispatchEvent(new Event(READ_STORAGE_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-8">
      <div className="flex flex-1 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11 lg:hidden"
          aria-label="Buka navigasi"
          onClick={onMenuClick}
        >
          <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <ThemeToggle />

        {/* Notifications Popover */}
        <div className="relative" ref={notificationsRef}>
          <Button
            variant="ghost"
            size="icon"
            className="relative min-h-11 min-w-11 rounded-lg"
            aria-label="Notifikasi"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((prev) => !prev)}
          >
            <Bell className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--surface)]"
              />
            )}
          </Button>

          {showNotifications && (
            <div className="absolute -right-12 mt-2 w-[calc(100vw-2rem)] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-md sm:right-0 sm:w-80">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Notifikasi
                </p>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      Tandai semua dibaca
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Tutup notifikasi"
                    onClick={() => setShowNotifications(false)}
                    className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
                  >
                    <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-1">
                {notifications.length > 0 ? (
                  notifications.map((n) => {
                    const isRead = readIdSet.has(n.id);
                    const relativeTime = formatRelativeTime(n.time);
                    return (
                      <div
                        key={n.id}
                        className={
                          isRead
                            ? "rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                            : "rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-subtle)] p-3"
                        }
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={
                              isRead
                                ? "text-xs font-medium text-[var(--text-primary)]"
                                : "text-xs font-semibold text-[var(--accent)]"
                            }
                          >
                            {n.title}
                          </p>
                          {relativeTime && (
                            <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                              {relativeTime}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {n.message}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-5 text-center text-xs text-[var(--text-secondary)]">
                    Belum ada notifikasi baru. Aktivitas booking dan review akan
                    muncul di sini.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-[var(--border)]" aria-hidden="true" />

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            aria-label="Menu pengguna"
            aria-expanded={showUserMenu}
            onClick={() => setShowUserMenu((prev) => !prev)}
            className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-1 transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
          >
            <div className="hidden flex-col items-end text-right md:flex">
              <p className="text-sm font-semibold leading-none text-[var(--text-primary)]">
                {user.name}
              </p>
              <p className="mt-1 rounded-md bg-[var(--surface-subtle)] px-1.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                {user.institution ?? user.role}
              </p>
            </div>
            <div className="relative size-9 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--accent-subtle)]">
              {user.avatarUrl ? (
                <Image
                  className="object-cover"
                  src={user.avatarUrl}
                  alt={user.name}
                  fill
                />
              ) : (
                <div className="flex size-full items-center justify-center text-sm font-semibold text-[var(--accent)]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-md">
              <div className="border-b border-[var(--border)] px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {user.email}
                </p>
              </div>
              <div className="mt-1 space-y-1">
                <Link
                  href="/dashboard/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
                >
                  <Settings className="size-4 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Pengaturan Profil</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    void signOut({ callbackUrl: "/" });
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--danger)] transition-colors duration-150 hover:bg-[var(--danger-subtle)]"
                >
                  <LogOut className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
