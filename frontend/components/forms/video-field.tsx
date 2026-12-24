"use client";

import type { ComponentProps, ReactNode } from "react";
import { YoutubeStill } from "@/components/youtube-still";
import { Field, Input } from "@/components/ui/field";
import { youtubeId } from "@/lib/youtube";

interface Props extends Omit<ComponentProps<"input">, "id"> {
  id?: string;
  /** What is typed now, to show which video it is */
  link: string;
  error?: string;
  label?: ReactNode;
  optional?: boolean;
}

/** A YouTube link or embed code, with the picture of the video under it */
export function VideoField({ id = "video_url", link, error, label = "YouTube video", optional = true, ...input }: Props) {
  const found = youtubeId(link);
  return (
    <div>
      <Field id={id} label={label} optional={optional} error={error} hint="Paste the link from the Share button, or the embed code. People see it after the photos.">
        <Input id={id} inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://youtu.be/" error={error} {...input} />
      </Field>
      {found && !error && (
        <div className="mt-3 flex items-center gap-4">
          <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-control bg-navy-deep">
            <YoutubeStill id={found} sizes="160px" small />
          </span>
          <p className="text-[15px]">
            <span className="block font-semibold text-ink">This video will be shown</span>
            <a href={`https://www.youtube.com/watch?v=${found}`} target="_blank" rel="noreferrer" className="text-link">
              Check it on YouTube
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
