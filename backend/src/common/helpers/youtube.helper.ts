/**
 * Finds the video id in anything people copy from YouTube: the address of the video,
 * the short youtu.be link, a Shorts link or the whole <iframe> embed code.
 * Only the id is used after this, so nothing else from the pasted text can reach a page.
 */
export function youtubeId(input: string): string | null {
  const text = input.trim();
  const source = /<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(text)?.[1] ?? text;
  const address = source.startsWith("//")
    ? "https:" + source
    : /^https?:\/\//i.test(source)
      ? source
      : "https://" + source;

  let url: URL;
  try {
    url = new URL(address.replace(/&amp;/g, "&"));
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined = null;
  if (host === "youtu.be") {
    id = parts[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = ["embed", "shorts", "live", "v"].includes(parts[0])
      ? parts[1]
      : url.searchParams.get("v");
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export function youtubeLink(id: string) {
  return "https://www.youtube.com/watch?v=" + id;
}
