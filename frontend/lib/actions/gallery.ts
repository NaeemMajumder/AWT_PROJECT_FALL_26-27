"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api } from "@/lib/api";
import { MAX_PHOTOS } from "@/lib/constants";
import { badPhotos, photoName } from "@/lib/photos";
import { gallerySchema } from "@/lib/schemas";
import { invalid, run, type Result } from "@/lib/actions/result";

export type GalleryKind = "pets" | "products";

/**
 * Saves the photos and the video of a pet or product. The owner and the admin may do this, the API checks who it is.
 * `order` holds the saved paths and "new" for each file. Without it only the video changes.
 */
export async function saveGallery(kind: GalleryKind, id: string, input: unknown, order: string[] | null = null, files: File[] = []): Promise<Result> {
  const where = z.object({ kind: z.enum(["pets", "products"]), id: z.uuid(), order: z.array(z.string()).max(MAX_PHOTOS).nullable() }).safeParse({ kind, id, order });
  const form = gallerySchema.safeParse(input);
  if (!where.success) return { ok: false, error: "Something is wrong with this listing. Load the page again." };
  if (!form.success) return invalid(form.error);
  const problem = badPhotos(files);
  if (problem) return problem;

  const body = new FormData();
  body.append("video_url", form.data.video_url);
  if (order) {
    body.append("order", JSON.stringify(order));
    for (const file of files) body.append("photos", file, photoName(file));
  }
  return run(async () => {
    await api(`/${kind}/${id}/gallery`, { method: "PATCH", body, auth: true });
    revalidatePath("/", "layout");
    return { message: order ? "Photos and video saved" : form.data.video_url ? "Video saved" : "Video removed", data: undefined };
  });
}
