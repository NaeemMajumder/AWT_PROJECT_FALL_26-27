import { useRef, useState } from "react";

/**
 * A row of slides that scrolls sideways. A finger can swipe it, and the buttons scroll it too,
 * so the number of the open slide always comes from where the row really is.
 */
export function useSlides(start = 0) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(start);

  function go(to: number, smooth = true) {
    const row = track.current;
    if (!row) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left: to * row.clientWidth, behavior: smooth && !calm ? "smooth" : "instant" });
  }

  function onScroll() {
    const row = track.current;
    if (row?.clientWidth) setIndex(Math.round(row.scrollLeft / row.clientWidth));
  }

  return { track, index, go, onScroll };
}
