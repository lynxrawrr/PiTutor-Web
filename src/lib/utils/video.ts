export type SupportedVideoProvider =
  | "YOUTUBE"
  | "VIMEO"
  | "GOOGLE_DRIVE"
  | "CUSTOM_EMBED";

function parseSafeHttpUrl(url: string): URL | null {
  try {
    const parsedUrl = new URL(url.trim());
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return null;
    }
    return parsedUrl;
  } catch {
    return null;
  }
}

export function detectVideoProvider(url: string): SupportedVideoProvider | null {
  const parsedUrl = parseSafeHttpUrl(url);
  if (!parsedUrl) {
    return null;
  }

  const hostname = parsedUrl.hostname.replace(/^www\./, "").toLowerCase();

  if (
    hostname === "youtube.com" ||
    hostname === "m.youtube.com" ||
    hostname === "youtu.be"
  ) {
    return "YOUTUBE";
  }

  if (hostname === "vimeo.com" || hostname === "player.vimeo.com") {
    return "VIMEO";
  }

  if (hostname === "drive.google.com") {
    return "GOOGLE_DRIVE";
  }

  return "CUSTOM_EMBED";
}

export function getYoutubeEmbedUrl(url: string): string | null {
  const parsedUrl = parseSafeHttpUrl(url);
  if (!parsedUrl) {
    return null;
  }

  const hostname = parsedUrl.hostname.replace(/^www\./, "").toLowerCase();
  let videoId: string | null = null;

  if (hostname === "youtube.com" || hostname === "m.youtube.com") {
    if (parsedUrl.pathname === "/watch") {
      videoId = parsedUrl.searchParams.get("v");
    } else if (parsedUrl.pathname.startsWith("/embed/")) {
      videoId = parsedUrl.pathname.split("/embed/")[1]?.split("/")[0] ?? null;
    } else if (parsedUrl.pathname.startsWith("/shorts/")) {
      videoId = parsedUrl.pathname.split("/shorts/")[1]?.split("/")[0] ?? null;
    }
  } else if (hostname === "youtu.be") {
    videoId = parsedUrl.pathname.split("/").filter(Boolean)[0] ?? null;
  }

  if (!videoId || !/^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
    return null;
  }

  return `https://www.youtube.com/embed/${videoId}`;
}

export function getVimeoEmbedUrl(url: string): string | null {
  const parsedUrl = parseSafeHttpUrl(url);
  if (!parsedUrl) {
    return null;
  }

  const hostname = parsedUrl.hostname.replace(/^www\./, "").toLowerCase();
  const segments = parsedUrl.pathname.split("/").filter(Boolean);
  let videoId: string | null = null;

  if (hostname === "player.vimeo.com" && segments[0] === "video" && segments[1]) {
    videoId = segments[1];
  } else if (hostname === "vimeo.com" && segments[0]) {
    videoId = segments[0];
  }

  if (!videoId || !/^\d+$/.test(videoId)) {
    return null;
  }

  return `https://player.vimeo.com/video/${videoId}`;
}

export function getGoogleDriveEmbedUrl(url: string): string | null {
  const parsedUrl = parseSafeHttpUrl(url);
  if (!parsedUrl) {
    return null;
  }

  const fileMatch = parsedUrl.pathname.match(
    /\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/,
  );
  const fileId = fileMatch?.[1] ?? parsedUrl.searchParams.get("id");

  if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    return null;
  }

  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export function getVideoEmbedUrl(url: string): string | null {
  const parsedUrl = parseSafeHttpUrl(url);
  if (!parsedUrl) {
    return null;
  }

  const provider = detectVideoProvider(url);

  if (provider === "YOUTUBE") {
    return getYoutubeEmbedUrl(url);
  }

  if (provider === "VIMEO") {
    return getVimeoEmbedUrl(url);
  }

  if (provider === "GOOGLE_DRIVE") {
    return getGoogleDriveEmbedUrl(url);
  }

  if (provider === "CUSTOM_EMBED") {
    return parsedUrl.toString();
  }

  return null;
}
