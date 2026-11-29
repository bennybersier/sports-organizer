/**
 * YouTube links, as a coach pastes them, reduced to one canonical form.
 *
 * Only YouTube is accepted: these links end up on the parents' page, and a
 * field that took any URL would put whatever anyone typed in front of every
 * family. Every shape YouTube hands out is recognised — the share button's
 * youtu.be, a watch page, a live stream, a short, an embed — and stored as a
 * plain watch link, keeping a start time when the link had one, since "the
 * third quarter starts 41 minutes into the stream" is the common case.
 */

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
]);

/** "1h2m3s", "95s" or "95" as seconds; null for anything else. */
function seconds(value: string | null): number | null {
  if (!value) return null;
  if (/^\d+$/.test(value)) return Number(value);
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
  if (!match || !match[0]) return null;
  const [, h = "0", m = "0", s = "0"] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/**
 * The canonical watch link for a YouTube URL, or null when it is not one.
 * `https://www.youtube.com/watch?v=<id>`, with `&t=<seconds>` when given.
 */
export function normalizeYouTubeUrl(input: string): string | null {
  let url: URL;
  try {
    const trimmed = input.trim();
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (!HOSTS.has(host)) return null;

  const path = url.pathname.split("/").filter(Boolean);
  let id: string | null = null;
  if (host === "youtu.be") id = path[0] ?? null;
  else if (path[0] === "watch") id = url.searchParams.get("v");
  else if (["live", "shorts", "embed", "v"].includes(path[0] ?? "")) id = path[1] ?? null;

  if (!id || !VIDEO_ID.test(id)) return null;

  const start = seconds(url.searchParams.get("t") ?? url.searchParams.get("start"));
  return `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}` : ""}`;
}
