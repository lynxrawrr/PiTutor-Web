import {
  BookOpen,
  Code2,
  Compass,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  Network,
  Sigma,
} from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";

const DEFAULT_FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80";

const categoryStyles: Record<
  string,
  {
    bgClass: string;
    accentClass: string;
    patternStroke: string;
    variant: "rings" | "grid" | "diagonal" | "waves" | "dots";
    icon: typeof BookOpen;
  }
> = {
  Pemrograman: {
    bgClass: "bg-[#0F4C5C] dark:bg-[#0D3844]",
    accentClass: "text-[#5EEAD4]",
    patternStroke: "rgba(94,234,212,0.22)",
    variant: "grid",
    icon: Code2,
  },
  "Data & AI": {
    bgClass: "bg-[#115E59] dark:bg-[#0D433F]",
    accentClass: "text-[#99F6E4]",
    patternStroke: "rgba(153,246,228,0.22)",
    variant: "dots",
    icon: Cpu,
  },
  "Basis Data": {
    bgClass: "bg-[#1E3A5F] dark:bg-[#172B47]",
    accentClass: "text-[#7DD3FC]",
    patternStroke: "rgba(125,211,252,0.22)",
    variant: "rings",
    icon: Database,
  },
  Matematika: {
    bgClass: "bg-[#4A3728] dark:bg-[#38291E]",
    accentClass: "text-[#FCD34D]",
    patternStroke: "rgba(252,211,77,0.22)",
    variant: "waves",
    icon: Sigma,
  },
  Jaringan: {
    bgClass: "bg-[#1F3A3D] dark:bg-[#16292B]",
    accentClass: "text-[#6EE7B7]",
    patternStroke: "rgba(110,231,183,0.22)",
    variant: "diagonal",
    icon: Network,
  },
};

const dynamicFallbackStyles: Array<{
  bgClass: string;
  accentClass: string;
  patternStroke: string;
  variant: "rings" | "grid" | "diagonal" | "waves" | "dots";
  icon: typeof BookOpen;
}> = [
  {
    bgClass: "bg-[#0F766E] dark:bg-[#0D4A45]",
    accentClass: "text-[#CCFBF1]",
    patternStroke: "rgba(204,251,241,0.22)",
    variant: "rings",
    icon: BookOpen,
  },
  {
    bgClass: "bg-[#1B4332] dark:bg-[#133024]",
    accentClass: "text-[#A7F3D0]",
    patternStroke: "rgba(167,243,208,0.22)",
    variant: "diagonal",
    icon: Compass,
  },
  {
    bgClass: "bg-[#2C3E50] dark:bg-[#1E2B37]",
    accentClass: "text-[#BAE6FD]",
    patternStroke: "rgba(186,230,253,0.22)",
    variant: "grid",
    icon: Layers,
  },
  {
    bgClass: "bg-[#3F3F46] dark:bg-[#27272A]",
    accentClass: "text-[#E4E4E7]",
    patternStroke: "rgba(228,228,231,0.22)",
    variant: "waves",
    icon: GraduationCap,
  },
];

function getCategoryStyle(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes("data") && normalized.includes("basis")) {
    return categoryStyles["Basis Data"];
  }
  if (normalized.includes("ai") || normalized.includes("data")) {
    return categoryStyles["Data & AI"];
  }
  if (normalized.includes("matematika") || normalized.includes("kalkulus")) {
    return categoryStyles.Matematika;
  }
  if (normalized.includes("jaringan") || normalized.includes("network")) {
    return categoryStyles.Jaringan;
  }
  if (
    normalized.includes("pemrograman") ||
    normalized.includes("web") ||
    normalized.includes("algoritma") ||
    normalized.includes("struktur")
  ) {
    return categoryStyles.Pemrograman;
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return dynamicFallbackStyles[hash % dynamicFallbackStyles.length];
}

type CourseThumbnailProps = {
  title: string;
  category: string;
  level?: string;
  thumbnailUrl?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function CourseThumbnail({
  title,
  category,
  thumbnailUrl,
  className,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw",
  priority = false,
}: CourseThumbnailProps) {
  const hasCustomImage =
    Boolean(thumbnailUrl) && thumbnailUrl !== DEFAULT_FALLBACK_PHOTO;

  if (hasCustomImage && thumbnailUrl) {
    return (
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-subtle)]",
          className,
        )}
      >
        <Image
          src={thumbnailUrl}
          alt={title}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  const style = getCategoryStyle(category);
  const Icon = style.icon;

  return (
    <div
      role="img"
      aria-label={`Ilustrasi kategori ${category} untuk ${title}`}
      className={cn(
        "relative flex aspect-video w-full items-center justify-center overflow-hidden border-b border-[var(--border)] select-none",
        style.bgClass,
        className,
      )}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 320 180"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {style.variant === "rings" && (
          <>
            <circle cx="272" cy="40" r="88" stroke={style.patternStroke} strokeWidth="1.5" />
            <circle cx="272" cy="40" r="56" stroke={style.patternStroke} strokeWidth="1.5" />
            <circle cx="48" cy="156" r="46" stroke={style.patternStroke} strokeWidth="1.25" />
          </>
        )}
        {style.variant === "grid" && (
          <>
            <path d="M0 45 H320 M0 90 H320 M0 135 H320" stroke={style.patternStroke} strokeWidth="1" />
            <path d="M80 0 V180 M160 0 V180 M240 0 V180" stroke={style.patternStroke} strokeWidth="1" />
            <rect x="216" y="24" width="76" height="48" rx="8" stroke={style.patternStroke} strokeWidth="1.5" />
          </>
        )}
        {style.variant === "diagonal" && (
          <>
            <path d="M-20 160 L120 -20 M40 190 L190 -10 M110 200 L260 -10 M180 200 L330 -10" stroke={style.patternStroke} strokeWidth="1.25" />
            <circle cx="256" cy="126" r="24" stroke={style.patternStroke} strokeWidth="1.5" />
            <circle cx="64" cy="52" r="14" stroke={style.patternStroke} strokeWidth="1.5" />
          </>
        )}
        {style.variant === "waves" && (
          <>
            <path d="M0 120 Q80 60 160 120 T320 120" stroke={style.patternStroke} strokeWidth="1.5" />
            <path d="M0 148 Q80 88 160 148 T320 148" stroke={style.patternStroke} strokeWidth="1.25" />
            <path d="M0 64 Q80 16 160 64 T320 64" stroke={style.patternStroke} strokeWidth="1" />
          </>
        )}
        {style.variant === "dots" && (
          <>
            {[48, 96, 144, 192, 240, 288].map((cx) =>
              [36, 90, 144].map((cy) => (
                <circle
                  key={`${cx}-${cy}`}
                  cx={cx}
                  cy={cy}
                  r="2.5"
                  fill={style.patternStroke}
                />
              )),
            )}
            <circle cx="240" cy="90" r="46" stroke={style.patternStroke} strokeWidth="1.5" />
          </>
        )}
      </svg>

      <div className="relative z-10 flex size-14 items-center justify-center rounded-xl border border-white/20 bg-black/20">
        <Icon className={cn("size-7", style.accentClass)} strokeWidth={1.75} aria-hidden="true" />
      </div>
    </div>
  );
}
