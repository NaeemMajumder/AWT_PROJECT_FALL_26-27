"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Opens under its button. Closes on Escape, on a click outside and after going to another page. */
export function Menu({ button, label, children }: { button: ReactNode; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const click = (event: PointerEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    const key = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", click);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={label}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-2 rounded-control px-2.5 font-semibold text-ink hover:bg-navy-soft aria-expanded:bg-navy-soft"
      >
        {button}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-68 origin-top-right rounded-panel border border-line bg-white p-2 shadow-[0_12px_32px_rgb(7_26_73/0.16)] [animation:dialog-in_140ms_ease-out]">
          {children}
        </div>
      )}
    </div>
  );
}
