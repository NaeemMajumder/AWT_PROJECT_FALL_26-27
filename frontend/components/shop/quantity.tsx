"use client";

import clsx from "clsx";
import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: "md" | "lg";
  label?: string;
}

/** Buttons only. It can never go below one or over the stock. */
export function Quantity({ value, max, onChange, disabled, size = "md", label = "Quantity" }: Props) {
  const box = clsx("grid place-items-center text-ink hover:bg-navy-soft disabled:text-[#b3bccb] disabled:hover:bg-white", size === "lg" ? "h-12.5 w-12" : "size-10");
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-center overflow-hidden rounded-control border border-[#b9c3d3] bg-white">
      <button type="button" className={box} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)} aria-label="One less">
        <Minus className="size-4.5" />
      </button>
      <output aria-live="polite" className={clsx("text-center font-bold tabular-nums text-ink", size === "lg" ? "w-10 text-lg" : "w-8")}>
        {value}
      </output>
      <button type="button" className={box} disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label="One more">
        <Plus className="size-4.5" />
      </button>
    </div>
  );
}
