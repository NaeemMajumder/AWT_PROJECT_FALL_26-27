import Link from "next/link";
import { X } from "lucide-react";

/** Every active filter in one line, each with its own way out */
export function FilterChips({ chips, clear }: { chips: { label: string; href: string }[]; clear: string }) {
  if (!chips.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link href={chip.href} scroll={false} className="flex min-h-9 items-center gap-1.5 rounded-full bg-navy-soft pl-3.5 pr-2.5 text-[15px] font-semibold text-navy hover:bg-[#dfe6f6]" aria-label={`Remove ${chip.label}`}>
            {chip.label}
            <X className="size-4" aria-hidden />
          </Link>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <Link href={clear} scroll={false} className="text-link px-2 text-[15px]">
            Clear all
          </Link>
        </li>
      )}
    </ul>
  );
}
