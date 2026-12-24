"use client";

import clsx from "clsx";
import { ImagePlus, ImageUp, LoaderCircle, X } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import type { Picked } from "@/components/forms/use-photos";
import { MAX_PHOTOS } from "@/lib/constants";
import { photo } from "@/lib/format";
import { FieldError } from "./field";

interface Props {
  id: string;
  list: Picked[];
  loading: boolean;
  error?: string;
  add: (files: File[]) => void;
  remove: (key: string) => void;
  makeMain: (key: string) => void;
}

/** Several photos. The first one is the main photo that cards and lists show. */
export function PhotoPicker({ id, list, loading, error, add, remove, makeMain }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [said, setSaid] = useState("");
  const full = list.length >= MAX_PHOTOS;

  const drop = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      setOver(true);
    },
    onDragLeave: () => setOver(false),
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      setOver(false);
      if (!full) add([...event.dataTransfer.files]);
    },
  };
  const edge = over ? "border-teal bg-teal-soft" : error ? "border-bad/60" : "border-[#b9c3d3] hover:border-navy hover:bg-navy-soft";
  const dashed = "flex cursor-pointer flex-col items-center justify-center rounded-control border-2 border-dashed text-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-bright";

  const field = (
    <input
      ref={input}
      id={id}
      type="file"
      accept="image/*"
      multiple
      disabled={full || loading}
      aria-describedby={error ? `${id}-error` : undefined}
      className="peer sr-only"
      onChange={(event) => {
        add([...(event.target.files ?? [])]);
        event.target.value = "";
      }}
    />
  );

  return (
    <div>
      {list.length === 0 ? (
        <div className="relative">
          {field}
          <label htmlFor={id} {...drop} className={clsx(dashed, edge, "min-h-40 gap-1 p-6")}>
            {loading ? <LoaderCircle className="size-8 animate-spin text-teal" aria-hidden /> : <ImageUp className="size-8 text-teal" strokeWidth={1.6} aria-hidden />}
            <span className="mt-1.5 font-semibold text-ink">{loading ? "Getting the photos ready" : "Choose photos"}</span>
            <span className="text-sm text-muted">Up to {MAX_PHOTOS}. Big photos from your phone are fine, we make them smaller.</span>
          </label>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-2 xs:grid-cols-3 sm:gap-x-4" {...drop}>
          {list.map((item, index) => (
            <li key={item.key}>
              <div className="relative aspect-square overflow-hidden rounded-control border border-line bg-wash">
                {/* Small previews, some of them only exist in this browser */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview ?? photo(item.path) ?? ""} alt={`Photo ${index + 1}`} className="size-full object-cover object-[50%_35%]" />
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => {
                    remove(item.key);
                    setSaid(`Photo ${index + 1} removed`);
                    input.current?.focus();
                  }}
                  className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-white text-ink shadow hover:bg-bad-soft hover:text-bad"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              {index === 0 ? (
                <p className="flex min-h-10 items-center text-[15px] font-semibold text-ink">Main photo</p>
              ) : (
                <button
                  type="button"
                  aria-label={`Make photo ${index + 1} the main photo`}
                  onClick={() => {
                    makeMain(item.key);
                    setSaid("This is the main photo now");
                    input.current?.focus();
                  }}
                  className="text-link min-h-10 text-[15px]"
                >
                  Make main
                </button>
              )}
            </li>
          ))}
          {/* Stays here when it is full, so the keyboard keeps its place */}
          <li className={clsx("relative", full && "sr-only")}>
            {field}
            <label htmlFor={id} className={clsx(dashed, edge, "aspect-square gap-1 p-2")}>
              {loading ? <LoaderCircle className="size-7 animate-spin text-teal" aria-hidden /> : <ImagePlus className="size-7 text-teal" strokeWidth={1.6} aria-hidden />}
              <span className="text-[15px] font-semibold leading-tight text-ink">{loading ? "Getting it ready" : "Add more"}</span>
              <span className="text-sm text-muted">
                {list.length} of {MAX_PHOTOS}
              </span>
            </label>
          </li>
        </ul>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
      {error && <FieldError id={id}>{error}</FieldError>}
    </div>
  );
}
