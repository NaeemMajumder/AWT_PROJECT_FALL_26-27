import clsx from "clsx";
import { Star } from "lucide-react";

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={clsx("inline-flex", className)} role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={clsx("size-4.5", star <= Math.round(value) ? "fill-[#f0a202] text-[#f0a202]" : "fill-line text-line")} />
      ))}
    </span>
  );
}

export function Rating({ average, total }: { average: number; total: number }) {
  if (total === 0) return <span className="text-muted">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Star className="size-4.5 fill-[#f0a202] text-[#f0a202]" aria-hidden />
      <span className="font-semibold text-ink">{average.toFixed(1)}</span>
      <span className="text-muted">
        ({total} {total === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}
