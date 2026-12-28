"use client";

import { AlertCircle } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

type VideoEmbedPlayerProps = {
  title: string;
  embedUrl?: string | null;
  className?: string;
};

export function VideoEmbedPlayer({
  title,
  embedUrl,
  className,
}: VideoEmbedPlayerProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const isLoaded = Boolean(embedUrl) && loadedUrl === embedUrl;

  if (!embedUrl) {
    return (
      <div
        className={cn(
          "flex aspect-video items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
          className,
        )}
      >
        <div className="flex max-w-sm flex-col items-center gap-3 px-6 text-center">
          <AlertCircle
            className="size-8 text-[var(--warning)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Video belum tersedia
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              URL video tidak valid atau belum bisa diubah menjadi embed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-[var(--border)] bg-black",
        className,
      )}
    >
      {!isLoaded ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#111315]"
        />
      ) : null}
      <iframe
        key={embedUrl}
        className="aspect-video w-full"
        title={title}
        src={embedUrl}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        onLoad={() => setLoadedUrl(embedUrl)}
      />
    </div>
  );
}
