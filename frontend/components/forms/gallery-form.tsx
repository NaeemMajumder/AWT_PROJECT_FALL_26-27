"use client";

import { useRouter } from "next/navigation";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { saveGallery, type GalleryKind } from "@/lib/actions/gallery";
import { gallerySchema } from "@/lib/schemas";
import { usePhotos } from "./use-photos";
import { useServerForm } from "./use-server-form";
import { VideoField } from "./video-field";

interface Props {
  kind: GalleryKind;
  id: string;
  photos: string[];
  video: string | null;
}

/** Changes the photos and the video of a listing that exists. Give it a key that changes with them. */
export function GalleryForm({ kind, id, photos: saved, video }: Props) {
  const router = useRouter();
  const photos = usePhotos(saved);
  const { form, submit, busy, error, problem } = useServerForm(
    gallerySchema,
    { video_url: video ?? "" },
    async (values) => {
      const result = await saveGallery(kind, id, values, photos.changed ? photos.order : null, photos.files);
      if (!result.ok) photos.setError(result.fields?.photo);
      return result;
    },
    (_, message) => {
      toast.success(message);
      router.refresh();
    },
  );
  const link = useWatch({ control: form.control, name: "video_url" });
  // Read on every render, otherwise the form does not tell us when a link is pasted
  const { isDirty } = form.formState;
  const changed = photos.changed || isDirty;

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {problem && !error("video_url") && <Notice tone="bad">{problem}</Notice>}
      <PhotoPicker id="photos" {...photos.picker} />
      <VideoField link={link} error={error("video_url")} {...form.register("video_url")} />
      <Button type="submit" busy={busy || photos.loading} busyText={photos.loading ? "Getting the photos ready" : "Saving"} disabled={!changed}>
        {changed ? "Save photos and video" : "Nothing changed yet"}
      </Button>
    </form>
  );
}
