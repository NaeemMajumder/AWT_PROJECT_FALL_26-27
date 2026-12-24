import { MAX_PHOTOS, MAX_UPLOAD_BYTES } from "@/lib/constants";

const TYPES = ["image/jpeg", "image/png"];

/** The browser has made the photos ready already. This is for requests that did not come from our form. */
export function badPhotos(files: File[]) {
  const text = files.length > MAX_PHOTOS ? `You can add up to ${MAX_PHOTOS} photos` : files.some((file) => !TYPES.includes(file.type) || file.size > MAX_UPLOAD_BYTES) ? "Choose JPG or PNG photos under 2 MB" : null;
  return text ? { ok: false as const, error: `${text}.`, fields: { photo: text } } : null;
}

export const photoName = (file: File) => (file.type === "image/png" ? "photo.png" : "photo.jpg");
