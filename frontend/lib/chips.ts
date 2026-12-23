import { withQuery, type Query } from "@/lib/catalog";
import { listOf } from "@/lib/facets";
import { cleanNumber } from "@/lib/bangla";
import { taka } from "@/lib/format";

export interface Chip {
  label: string;
  href: string;
}

/** Turns the filters in the address into chips. Each chip links to the same page without that one filter. */
export function chipsFor(path: string, query: Query) {
  const chips: Chip[] = [];
  const read = (key: string) => String((Array.isArray(query[key]) ? query[key]?.[0] : query[key]) ?? "");
  const without = (change: Record<string, string | null>) => withQuery(path, query, { ...change, page: null });

  return {
    chips,
    text(key: string, label: (value: string) => string) {
      if (read(key)) chips.push({ label: label(read(key)), href: without({ [key]: null }) });
    },
    list(key: string, options: { value: string; label: string }[], label: (value: string) => string = (v) => v) {
      const chosen = listOf(read(key));
      for (const value of chosen) {
        const name = options.find((option) => option.value === value)?.label ?? value;
        chips.push({ label: label(name), href: without({ [key]: chosen.filter((item) => item !== value).join(",") || null }) });
      }
    },
    price() {
      const min = Number(cleanNumber(read("min")));
      const max = Number(cleanNumber(read("max")));
      const label = min && max ? `${taka(min)} to ${taka(max)}` : min ? `Over ${taka(min)}` : max ? `Under ${taka(max)}` : "";
      if (label) chips.push({ label, href: without({ min: null, max: null }) });
    },
  };
}
