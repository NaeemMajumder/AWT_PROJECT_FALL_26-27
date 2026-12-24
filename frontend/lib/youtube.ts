/**
 * Finds the video id in anything people copy from YouTube: the address of the video,
 * the short youtu.be link, a Shorts link or the whole <iframe> embed code.
 * The API checks the same things again before it saves.
 */
export function youtubeId(input: string | null | undefined): string | null {
  const text = input?.trim();
  if (!text) return null;
  const source = /<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(text)?.[1] ?? text;
  const address = source.startsWith("//") ? "https:" + source : /^https?:\/\//i.test(source) ? source : "https://" + source;

  let url: URL;
  try {
    url = new URL(address.replace(/&amp;/g, "&"));
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined = null;
  if (host === "youtu.be") id = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = ["embed", "shorts", "live", "v"].includes(parts[0]) ? parts[1] : url.searchParams.get("v");
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const youtubeLink = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** The player that sets no cookies before somebody presses play */
export const youtubePlayer = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;

/** The still picture YouTube has for every video. The small one has no black bars. */
export const youtubeStill = (id: string, small?: boolean) => `https://i.ytimg.com/vi/${id}/${small ? "mqdefault" : "hqdefault"}.jpg`;
