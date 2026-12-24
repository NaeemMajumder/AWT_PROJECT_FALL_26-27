import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  index: number;
  count: number;
  go: (index: number) => void;
  small?: boolean;
  /** On a phone people swipe, so the arrows are only for a mouse */
  mouseOnly?: boolean;
}

export function Arrows({ index, count, go, small, mouseOnly }: Props) {
  const look = clsx(
    "absolute top-1/2 z-10 grid -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-md transition-opacity hover:bg-navy-soft disabled:pointer-events-none disabled:opacity-0",
    small ? "size-9" : "size-11",
    mouseOnly && "pointer-coarse:hidden",
  );
  return (
    <>
      <button type="button" aria-label="Previous" disabled={index === 0} onClick={() => go(index - 1)} className={clsx(look, small ? "left-1.5" : "left-3")}>
        <ChevronLeft className="size-6" aria-hidden />
      </button>
      <button type="button" aria-label="Next" disabled={index >= count - 1} onClick={() => go(index + 1)} className={clsx(look, small ? "right-1.5" : "right-3")}>
        <ChevronRight className="size-6" aria-hidden />
      </button>
    </>
  );
}
