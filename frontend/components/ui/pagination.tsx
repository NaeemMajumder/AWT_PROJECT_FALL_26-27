import Link from "next/link";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  pages: number;
  /** Gives the address of a page and keeps the filters in it */
  href: (page: number) => string;
}

/** Page numbers instead of endless scrolling: people can come back to where they were and reach the footer */
export function Pagination({ page, pages, href }: Props) {
  if (pages <= 1) return null;
  const numbers = visible(page, pages);
  const box = "grid min-h-11 min-w-11 place-items-center rounded-control px-2 font-semibold";

  return (
    <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} className={clsx(box, "text-navy hover:bg-navy-soft")} aria-label="Previous page" rel="prev">
          <ChevronLeft className="size-5" />
        </Link>
      ) : (
        <span className={clsx(box, "text-line")} aria-hidden>
          <ChevronLeft className="size-5" />
        </span>
      )}
      {numbers.map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} className="px-1 text-muted" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={number}
            href={href(number)}
            aria-current={number === page ? "page" : undefined}
            aria-label={`Page ${number}`}
            className={clsx(box, number === page ? "bg-navy text-white" : "text-ink hover:bg-navy-soft")}
          >
            {number}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link href={href(page + 1)} className={clsx(box, "text-navy hover:bg-navy-soft")} aria-label="Next page" rel="next">
          <ChevronRight className="size-5" />
        </Link>
      ) : (
        <span className={clsx(box, "text-line")} aria-hidden>
          <ChevronRight className="size-5" />
        </span>
      )}
    </nav>
  );
}

function visible(page: number, pages: number): (number | null)[] {
  if (pages <= 6) return Array.from({ length: pages }, (_, index) => index + 1);
  const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const list = [...new Set(near)].sort((a, b) => a - b);
  return list.flatMap((n, index) => (index > 0 && n - list[index - 1] > 1 ? [null, n] : [n]));
}
