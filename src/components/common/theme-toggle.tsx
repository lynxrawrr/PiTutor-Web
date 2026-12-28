"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const THEME_STORAGE_KEY = "pitutor:theme";
const THEME_CHANGE_EVENT = "pitutor:theme-change";

type ThemeMode = "light" | "dark";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const isDark = theme === "dark";

  function handleToggle() {
    const nextTheme: ThemeMode = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      onClick={handleToggle}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-1 transition-colors duration-200 hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
        className,
      )}
    >
      <span className="pointer-events-none flex w-full items-center justify-between px-1 text-[var(--text-secondary)]">
        <Sun className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        <Moon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1 top-1 flex size-6 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-xs transition-transform duration-200 ease-out",
          isDark ? "translate-x-6" : "translate-x-0",
        )}
      >
        {isDark ? (
          <Moon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Sun className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
