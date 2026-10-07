export function mediaUrl(value?: string | null): string {
  if (!value) return "";
  try {
    const url = new URL(value.trim());
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password && value.trim().length <= 500 ? value.trim() : "";
  } catch { return ""; }
}

/** Convert supported trailer page URLs into safe embedded-player URLs. */
export function trailerEmbedUrl(value?: string | null): string {
  const raw = mediaUrl(value);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : "";
    }
    if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
      const id = url.searchParams.get("v") || (url.pathname.startsWith("/embed/") ? url.pathname.split("/")[2] : "");
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : "";
    }
    if (host === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : "";
    }
    if (host === "player.vimeo.com" && url.pathname.startsWith("/video/")) return raw;
  } catch { /* mediaUrl already filters malformed values */ }
  return "";
}
