"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";
import { useFilter } from "@/components/ui/filters";

/** Finds inside the open list. Enter or the button searches, the cross clears. */
export function SearchBox({ label, placeholder }: { label: string; placeholder: string }) {
  const { get, set } = useFilter();
  const saved = get("q");
  const [last, setLast] = useState(saved);
  const [text, setText] = useState(saved);
  if (saved !== last) {
    setLast(saved);
    setText(saved);
  }

  return (
    <form
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        set({ q: text.trim() });
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input className="field !pl-11 !pr-11" aria-label={label} placeholder={placeholder} value={text} onChange={(event) => setText(event.target.value)} enterKeyHint="search" />
      {text && (
        <button
          type="button"
          aria-label="Clear the search"
          className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-control text-muted hover:text-ink"
          onClick={() => {
            setText("");
            set({ q: "" });
          }}
        >
          <X className="size-5" />
        </button>
      )}
    </form>
  );
}
