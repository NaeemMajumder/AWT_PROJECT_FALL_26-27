"use client";

import clsx from "clsx";
import { Play } from "lucide-react";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { Photo } from "@/components/photo";
import { YoutubeStill } from "@/components/youtube-still";
import { youtubeId, youtubePlayer } from "@/lib/youtube";
import { Arrows } from "./arrows";
import { useSlides } from "./use-slides";
import { PhotoViewer } from "./viewer";

interface Props {
  /** The main photo first */
  photos: string[];
  video?: string | null;
  title: string;
  /** Species or category, for the picture when there is no photo */
  kind?: string | null;
  sizes: string;
  /** The shape of the big picture */
  shape: string;
  /** Links the photo to the same photo on a card, so it grows into place */
  transition?: string;
  small?: boolean;
}

/** Big picture on top, small ones below, the video always last */
export function Gallery({ photos, video, title, kind, sizes, shape, transition, small }: Props) {
  const videoId = youtubeId(video);
  const count = photos.length + (videoId ? 1 : 0);
  const { track, index, go, onScroll } = useSlides();
  const [open, setOpen] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const thumbs = useRef<HTMLUListElement>(null);
  const onVideo = !!videoId && index === photos.length;

  // Nobody wants to hear a video they have left
  if (playing && !onVideo) setPlaying(false);

  // Keeps the small picture of the open slide in view, without moving the page
  useEffect(() => {
    const row = thumbs.current;
    const item = row?.children[index] as HTMLElement | undefined;
    if (row && item) row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  const box = (
    <div className={clsx("relative overflow-hidden rounded-panel bg-wash", shape)}>
      {count === 0 ? (
        <Photo path={null} alt={title} kind={kind} sizes={sizes} />
      ) : (
        <ul ref={track} onScroll={onScroll} className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {photos.map((path, number) => (
            <li key={path} inert={number !== index} className="relative size-full shrink-0 snap-center">
              <Photo path={path} alt={count > 1 ? `${title}, photo ${number + 1}` : title} kind={kind} sizes={sizes} priority={number === 0 && !small} />
              <button type="button" aria-label={`Open photo ${number + 1} on the whole screen`} onClick={() => setOpen(number)} className="absolute inset-0 cursor-zoom-in rounded-panel focus-visible:-outline-offset-4" />
            </li>
          ))}
          {videoId && (
            <li inert={!onVideo} className="relative grid size-full shrink-0 snap-center items-center bg-navy-deep">
              {playing && onVideo ? (
                <iframe
                  src={youtubePlayer(videoId)}
                  title={`Video of ${title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              ) : (
                <>
                  <span className="relative block aspect-video w-full">
                    <YoutubeStill id={videoId} sizes={sizes} />
                  </span>
                  <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 grid place-items-center rounded-panel focus-visible:-outline-offset-4">
                    <span className={clsx("flex items-center gap-2.5 rounded-full bg-white font-bold text-navy shadow-lg transition-transform group-hover:scale-105", small ? "p-3" : "py-3.5 pl-5 pr-6 text-[17px]")}>
                      <Play className="size-6 fill-current" aria-hidden />
                      <span className={clsx(small && "sr-only")}>Play the video</span>
                    </span>
                  </button>
                </>
              )}
            </li>
          )}
        </ul>
      )}
      {count > 1 && (
        <>
          <Arrows index={index} count={count} go={go} small={small} mouseOnly />
          {!onVideo && (
            <p className="pointer-events-none absolute bottom-3 right-3 rounded-[6px] bg-navy-deep/80 px-2 py-0.5 text-sm font-semibold text-white" aria-hidden>
              {index + 1} of {count}
            </p>
          )}
        </>
      )}
    </div>
  );

  return (
    <section aria-label={`${videoId ? "Photos and video" : "Photos"} of ${title}`}>
      {transition ? (
        <ViewTransition name={transition} share="photo" default="none">
          {box}
        </ViewTransition>
      ) : (
        box
      )}
      {count > 1 && (
        <ul ref={thumbs} className={clsx("no-scrollbar relative -mx-1 flex overflow-x-auto p-1", small ? "mt-1.5 gap-2" : "mt-2 gap-2.5")}>
          {Array.from({ length: count }, (_, number) => {
            const active = number === index;
            return (
              <li key={photos[number] ?? "video"} className="shrink-0">
                <button
                  type="button"
                  aria-label={number < photos.length ? `Photo ${number + 1} of ${title}` : `Video of ${title}`}
                  aria-current={active || undefined}
                  onClick={() => go(number, Math.abs(number - index) === 1)}
                  className={clsx("relative block overflow-hidden rounded-control bg-wash", small ? "size-12" : "size-16 sm:size-20", active ? "ring-2 ring-navy ring-offset-2" : "hover:opacity-80")}
                >
                  {number < photos.length ? (
                    <Photo path={photos[number]} alt="" kind={kind} sizes="80px" />
                  ) : (
                    <span className="absolute inset-0 bg-navy-deep">
                      <YoutubeStill id={videoId!} sizes="160px" small />
                      <span className="absolute inset-0 grid place-items-center bg-navy-deep/30">
                        <span className={clsx("grid place-items-center rounded-full bg-white text-navy", small ? "size-6" : "size-8")}>
                          <Play className={clsx("translate-x-px fill-current", small ? "size-3" : "size-4")} aria-hidden />
                        </span>
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {open !== null && (
        <PhotoViewer
          photos={photos}
          title={title}
          start={open}
          onClose={(last) => {
            setOpen(null);
            go(last, false);
          }}
        />
      )}
    </section>
  );
}
