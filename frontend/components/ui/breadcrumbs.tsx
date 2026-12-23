import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items, current }: { items: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="You are here" className="py-3 text-[15px]">
      <ol className="flex items-center gap-1.5 text-muted">
        {items.map((item) => (
          <li key={item.href} className="flex shrink-0 items-center gap-1.5">
            <Link href={item.href} className="inline-block py-1 hover:text-navy hover:underline">
              {item.label}
            </Link>
            <ChevronRight className="size-4" aria-hidden />
          </li>
        ))}
        <li className="truncate text-ink" aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
