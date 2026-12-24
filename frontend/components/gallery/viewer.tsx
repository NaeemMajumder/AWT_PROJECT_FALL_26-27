"use client";

import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Photo } from "@/components/photo";
import { Arrows } from "./arrows";
import { useSlides } from "./use-slides";

interface Props {
  photos: string[];
  title: string;
  start: number;
  /** Gets the photo that was open last, so the page can show the same one */
  onClose: (index: number) => void;
}

/** The whole photo on the whole screen, nothing cut off */
export function PhotoViewer({ photos, title, start, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { track, index, go, onScroll } = useSlides(start);

  useLayoutEffect(() => {
    dialog.current?.showModal();
    go(start, false);
    // Only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`Photos of ${title}`}
      onClose={() => onClose(index)}
      onKeyDown={(event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        go(Math.min(Math.max(index + step, 0), photos.length - 1));
      }}
      className="h-dvh max-h-none w-screen max-w-none bg-navy-deep text-white open:flex open:flex-col"
    >
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 pl-5 pr-3">
        <p aria-live="polite" className="font-semibold">
          {photos.length > 1 ? `${index + 1} of ${photos.length}` : title}
        </p>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-control hover:bg-white/15">
          <X className="size-6" aria-hidden />
        </button>
      </header>
      <div className="relative min-h-0 flex-1">
        <ul ref={track} onScroll={onScroll} className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {photos.map((path, number) => (
            <li key={path} className="relative size-full shrink-0 snap-center">
              <Photo path={path} alt={photos.length > 1 ? `${title}, photo ${number + 1}` : title} sizes="100vw" whole />
            </li>
          ))}
        </ul>
        {photos.length > 1 && <Arrows index={index} count={photos.length} go={go} mouseOnly />}
      </div>
      <div className="h-[max(1rem,env(safe-area-inset-bottom))] shrink-0" />
    </dialog>
  );
}
