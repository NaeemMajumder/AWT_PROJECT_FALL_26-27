"use client";

import clsx from "clsx";
import { FileText, ImageUp, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { shrinkPhoto } from "@/lib/image";
import { FieldError } from "./field";

interface Props {
  id: string;
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string;
  /** Tells the form to wait while a big photo is made smaller */
  onBusy?: (busy: boolean) => void;
  /** Also takes a PDF, for papers */
  document?: boolean;
}

export function FileDrop({ id, file, onFile, onBusy, error, document: allowPdf }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    // The preview address has to be made and thrown away together with the file
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [file]);

  async function take(chosen: File | undefined) {
    if (!chosen) return;
    setProblem(undefined);
    if (allowPdf && chosen.type === "application/pdf") {
      if (chosen.size > MAX_UPLOAD_BYTES) setProblem("This PDF is over 2 MB. Choose a smaller one or a photo of the paper.");
      else onFile(chosen);
      return;
    }
    setBusy(true);
    onBusy?.(true);
    try {
      onFile(await shrinkPhoto(chosen));
    } catch (failure) {
      setProblem(failure instanceof Error ? failure.message : "This file did not work. Choose another one.");
    } finally {
      setBusy(false);
      onBusy?.(false);
      if (input.current) input.current.value = "";
    }
  }

  const message = problem ?? error;

  return (
    <div>
      <input
        ref={input}
        id={id}
        type="file"
        accept={allowPdf ? "image/*,application/pdf" : "image/*"}
        className="peer sr-only"
        aria-describedby={message ? `${id}-error` : undefined}
        onChange={(event) => take(event.target.files?.[0])}
      />
      {file ? (
        <div className="relative overflow-hidden rounded-control border border-line bg-wash">
          {preview ? (
            // A local preview, there is nothing for next/image to load from a server
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="The photo you chose" className="mx-auto max-h-80 w-full object-contain" />
          ) : (
            <p className="flex items-center gap-3 p-4 font-semibold text-ink">
              <FileText className="size-6 text-teal" aria-hidden />
              <span className="truncate pr-10">{file.name}</span>
            </p>
          )}
          <button type="button" aria-label="Remove the file" onClick={() => onFile(null)} className="absolute right-2.5 top-2.5 grid size-10 place-items-center rounded-full bg-white text-ink shadow hover:bg-bad-soft hover:text-bad">
            <X className="size-5" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            void take(event.dataTransfer.files[0]);
          }}
          className={clsx(
            "flex min-h-40 cursor-pointer flex-col items-center justify-center gap-1 rounded-control border-2 border-dashed p-6 text-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-teal-bright",
            over ? "border-teal bg-teal-soft" : message ? "border-bad/60" : "border-[#b9c3d3] hover:border-navy hover:bg-navy-soft",
          )}
        >
          {busy ? <LoaderCircle className="size-8 animate-spin text-teal" aria-hidden /> : <ImageUp className="size-8 text-teal" strokeWidth={1.6} aria-hidden />}
          <span className="mt-1.5 font-semibold text-ink">{busy ? "Getting the photo ready" : allowPdf ? "Choose a photo or PDF" : "Choose a photo"}</span>
          <span className="text-sm text-muted">{allowPdf ? "PDF up to 2 MB. Big photos are made smaller for you." : "Big photos from your phone are fine, we make them smaller"}</span>
        </label>
      )}
      {message && <FieldError id={id}>{message}</FieldError>}
    </div>
  );
}
