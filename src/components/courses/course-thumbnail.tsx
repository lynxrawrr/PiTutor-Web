import { BookOpen, Code2, Cpu, Database, Network, Sigma } from "lucide-react";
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
    icon: typeof BookOpen;
  }
> = {
  Pemrograman: {
    bgClass: "bg-[#0F4C5C] dark:bg-[#0D3844]",
    accentClass: "text-[#5EEAD4]",
    patternStroke: "rgba(94,234,212,0.18)",
    icon: Code2,
  },
  "Data & AI": {
    bgClass: "bg-[#115E59] dark:bg-[#0D433F]",
    accentClass: "text-[#99F6E4]",
    patternStroke: "rgba(153,246,228,0.18)",
    icon: Cpu,
  },
  "Basis Data": {
    bgClass: "bg-[#1E3A5F] dark:bg-[#172B47]",
    accentClass: "text-[#7DD3FC]",
    patternStroke: "rgba(125,211,252,0.18)",
    icon: Database,
  },
  Matematika: {
    bgClass: "bg-[#4A3728] dark:bg-[#38291E]",
    accentClass: "text-[#FCD34D]",
    patternStroke: "rgba(252,211,77,0.18)",
    icon: Sigma,
  },
  Jaringan: {
    bgClass: "bg-[#1F3A3D] dark:bg-[#16292B]",
    accentClass: "text-[#6EE7B7]",
    patternStroke: "rgba(110,231,183,0.18)",
    icon: Network,
  },
};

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
  return {
    bgClass: "bg-[#0F766E] dark:bg-[#0D4A45]",
    accentClass: "text-[#CCFBF1]",
    patternStroke: "rgba(204,251,241,0.18)",
    icon: BookOpen,
  };
}

type CourseThumbnailProps = {
  title: string;
  category: string;
  level: string;
  thumbnailUrl?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function CourseThumbnail({
  title,
  category,
  level,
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
      className={cn(
        "relative flex aspect-video w-full flex-col justify-between overflow-hidden border-b border-[var(--border)] p-4 text-white select-none",
        style.bgClass,
        className,
      )}
    >
      {/* Subtle geometric academic motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 320 180"
        fill="none"
        preserveAspectRatio="none"
      >
        <circle
          cx="280"
          cy="36"
          r="84"
          stroke={style.patternStroke}
          strokeWidth="1.5"
        />
        <circle
          cx="280"
          cy="36"
          r="52"
          stroke={style.patternStroke}
          strokeWidth="1.5"
        />
        <path
          d="M0 144 H320 M216 0 V180"
          stroke={style.patternStroke}
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-black/25 px-2 py-1 text-[11px] font-semibold text-white">
          <Icon className={cn("size-3.5", style.accentClass)} strokeWidth={1.75} aria-hidden="true" />
          {category}
        </span>
        <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
          {level}
        </span>
      </div>

      <p className="relative z-10 line-clamp-2 max-w-[88%] text-base font-bold leading-snug text-white">
        {title}
      </p>
    </div>
  );
}
