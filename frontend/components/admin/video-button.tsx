"use client";

import { useState, useTransition } from "react";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useServerForm } from "@/components/forms/use-server-form";
import { VideoField } from "@/components/forms/video-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { saveGallery, type GalleryKind } from "@/lib/actions/gallery";
import { gallerySchema } from "@/lib/schemas";

interface Props {
  kind: GalleryKind;
  id: string;
  title: string;
  video: string | null;
  size?: "sm" | "md";
}

/** The admin can put a YouTube video on any listing, change it or take it off */
export function VideoButton({ kind, id, title, video, size = "sm" }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button look="outline" size={size} onClick={() => setOpen(true)}>
        {video ? "Change video" : "Add video"}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={video ? "Change the video" : "Add a video"} sheet>
        <VideoForm kind={kind} id={id} title={title} video={video} onDone={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function VideoForm({ kind, id, title, video, onDone }: Omit<Props, "size"> & { onDone: () => void }) {
  const [removing, remove] = useTransition();
  const { form, submit, busy, error, problem } = useServerForm(
    gallerySchema,
    { video_url: video ?? "" },
    (values) => saveGallery(kind, id, values),
    (_, message) => {
      toast.success(message);
      onDone();
    },
  );
  const link = useWatch({ control: form.control, name: "video_url" });
  // Read on every render, otherwise the form does not tell us when a link is pasted
  const { isDirty } = form.formState;

  return (
    <form onSubmit={submit} noValidate>
      <p className="mb-4 font-semibold text-ink">{title}</p>
      <VideoField id={`video-${id}`} link={link} error={error("video_url") ?? problem} label="YouTube link" optional={false} data-autofocus {...form.register("video_url")} />
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        {video && (
          <Button
            look="danger"
            busy={removing}
            busyText="Removing"
            disabled={busy}
            onClick={() =>
              remove(async () => {
                const result = await saveGallery(kind, id, { video_url: "" });
                if (!result.ok) return void toast.error(result.error);
                toast.success(result.message);
                onDone();
              })
            }
          >
            Remove the video
          </Button>
        )}
        <Button type="submit" busy={busy} busyText="Saving" disabled={removing || !link.trim() || !isDirty}>
          Save the video
        </Button>
      </div>
    </form>
  );
}
