"use client";

import clsx from "clsx";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Slides up from the bottom on phones */
  sheet?: boolean;
  wide?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

/** The browser's own dialog: keeps the focus inside, closes with Escape and gives the focus back */
export function Dialog({ open, onClose, title, sheet, wide, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Start in the first field on a computer. On a phone that would open the keyboard over everything.
      const field = window.matchMedia("(pointer: fine)").matches && dialog.querySelector<HTMLElement>("[data-autofocus]");
      (field || dialog.querySelector<HTMLElement>("h2"))?.focus();
      document.body.style.overflow = "hidden";
    }
    if (!open && dialog.open) dialog.close();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className={clsx(
        "max-h-[min(92dvh,760px)] w-[calc(100%-2rem)] overflow-hidden rounded-panel bg-white open:flex open:flex-col",
        wide ? "max-w-2xl" : "max-w-md",
        sheet && "sheet max-md:mb-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none",
      )}
    >
      {open && (
        <>
          <header className="flex items-center justify-between gap-4 border-b border-line py-3 pl-5 pr-3">
            <h2 id={titleId} tabIndex={-1} className="text-lg font-bold outline-none">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-control text-muted hover:bg-wash hover:text-ink">
              <X className="size-5" />
            </button>
          </header>
          <div className="overflow-y-auto overscroll-contain p-5">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2.5 border-t border-line px-5 py-4">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}
