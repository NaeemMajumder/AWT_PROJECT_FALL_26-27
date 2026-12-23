"use client";

import clsx from "clsx";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState, useTransition, type ReactNode } from "react";
import { listOf, type Option } from "@/lib/facets";
import { cleanNumber } from "@/lib/bangla";
import { Button } from "./button";
import { Dialog } from "./dialog";

/** Changes filters in the address and goes back to page 1. The address holds everything, so Back and sharing work. */
export function useFilter() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [busy, start] = useTransition();

  function set(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    // A new entry in the history, so Back undoes the last filter
    start(() => router.push(`${path}?${next}`, { scroll: false }));
  }

  return { get: (key: string) => params.get(key) ?? "", set, busy };
}

interface PanelProps {
  active: number;
  total: number;
  noun: string;
  clear: string;
  /** Sits next to the button on phones, so both stay in one row */
  beside?: ReactNode;
  children: ReactNode;
}

/** Beside the list on a computer. On phones and tablets it opens in a sheet with the result count on the button. */
export function FilterPanel({ active, total, noun, clear, beside, children }: PanelProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <div className="max-lg:hidden">{children}</div>
      <div className="grid grid-cols-2 gap-3 lg:hidden">
        <Button look="outline" className={beside ? undefined : "col-span-2"} onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-5" aria-hidden />
          Filters{active > 0 && ` (${active})`}
        </Button>
        {beside}
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        sheet
        footer={
          <>
            {active > 0 && (
              <Button look="outline" onClick={() => router.replace(clear, { scroll: false })}>
                Clear all
              </Button>
            )}
            <Button className="flex-1" onClick={() => setOpen(false)}>
              {total ? `Show ${total} ${noun}` : "Nothing found, go back"}
            </Button>
          </>
        }
      >
        {children}
      </Dialog>
    </>
  );
}

/** One filter with a heading that folds away */
export function FilterGroup({ title, open = true, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group/filter border-b border-line py-4 first:pt-0 last:border-b-0">
      <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between rounded-[4px] font-bold text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-5 text-muted transition-transform group-open/filter:rotate-180" aria-hidden />
      </summary>
      <div className="pt-2.5">{children}</div>
    </details>
  );
}

interface OptionsProps {
  name: string;
  label: string;
  options: Option[];
  /** How many show before "Show more" */
  limit?: number;
  /** Adds a small search box, for long lists like districts */
  searchable?: string;
  /** Other filters that make no sense any more after a change here */
  resets?: string[];
}

export function FilterOptions({ name, label, options, limit = 6, searchable, resets = [] }: OptionsProps) {
  const { get, set } = useFilter();
  const id = useId();
  const [all, setAll] = useState(false);
  const [find, setFind] = useState("");
  const saved = get(name);
  // Ticks at once, without waiting for the new list
  const [local, setLocal] = useState<{ from: string; to: string } | null>(null);
  const chosen = listOf(local && local.from === saved ? local.to : saved);

  if (!options.length) return <p className="text-[15px] text-muted">Nothing to choose here.</p>;

  function toggle(value: string) {
    const next = chosen.includes(value) ? chosen.filter((item) => item !== value) : [...chosen, value];
    setLocal({ from: saved, to: next.join(",") });
    set({ [name]: next.join(","), ...Object.fromEntries(resets.map((key) => [key, ""])) });
  }

  const found = find ? options.filter((option) => option.label.toLowerCase().includes(find.toLowerCase())) : options;
  const shown = all || find ? found : found.filter((option, index) => index < limit || chosen.includes(option.value));
  const more = found.length - shown.length;

  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      {searchable && options.length > limit && (
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-muted" aria-hidden />
          <input className="field !min-h-10 !py-1.5 !pl-9" value={find} onChange={(event) => setFind(event.target.value)} placeholder={searchable} aria-label={searchable} />
        </div>
      )}
      <ul className={clsx((all || find) && "max-h-72 overflow-y-auto overscroll-contain")}>
        {shown.map((option) => {
          const on = chosen.includes(option.value);
          return (
            <li key={option.value}>
              <label htmlFor={`${id}-${option.value}`} className={clsx("flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[6px] pr-1 hover:text-navy lg:min-h-9", on ? "font-semibold text-ink" : option.count === 0 && "text-muted")}>
                <input id={`${id}-${option.value}`} type="checkbox" className="ml-0.5 size-5 shrink-0 accent-navy" checked={on} onChange={() => toggle(option.value)} />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                <span className="text-sm font-normal text-muted">{option.count}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {find && !found.length && <p className="py-2 text-[15px] text-muted">No match for “{find}”.</p>}
      {(more > 0 || all) && !find && (
        <button type="button" className="text-link min-h-9 text-[15px]" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show ${more} more`}
        </button>
      )}
    </fieldset>
  );
}

export function FilterCheck({ name, count, children }: { name: string; count: number; children: ReactNode }) {
  const { get, set } = useFilter();
  const saved = !!get(name);
  const [local, setLocal] = useState<{ from: boolean; to: boolean } | null>(null);
  const on = local && local.from === saved ? local.to : saved;
  return (
    <label className={clsx("flex min-h-10 cursor-pointer items-center gap-2.5 pr-1 hover:text-navy lg:min-h-9", on && "font-semibold text-ink")}>
      <input
        type="checkbox"
        className="ml-0.5 size-5 shrink-0 accent-navy"
        checked={on}
        onChange={(event) => {
          setLocal({ from: saved, to: event.target.checked });
          set({ [name]: event.target.checked ? "1" : "" });
        }}
      />
      <span className="min-w-0 flex-1">{children}</span>
      <span className="text-sm font-normal text-muted">{count}</span>
    </label>
  );
}

/** Ready-made ranges for a quick choice, and two boxes for an exact one */
export function FilterPrice({ ranges, counts }: { ranges: { label: string; min: string; max: string }[]; counts: number[] }) {
  const { get, set } = useFilter();
  const now = `${get("min")}-${get("max")}`;
  const [last, setLast] = useState(now);
  const [min, setMin] = useState(get("min"));
  const [max, setMax] = useState(get("max"));
  if (now !== last) {
    setLast(now);
    setMin(get("min"));
    setMax(get("max"));
  }

  const wrong = !!cleanNumber(min) && !!cleanNumber(max) && Number(cleanNumber(min)) > Number(cleanNumber(max));

  // Waits until the person stops typing
  useEffect(() => {
    if (wrong || (cleanNumber(min) === get("min") && cleanNumber(max) === get("max"))) return;
    const timer = setTimeout(() => set({ min: cleanNumber(min).replace(/\D/g, ""), max: cleanNumber(max).replace(/\D/g, "") }), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [min, max]);

  return (
    <fieldset>
      <legend className="sr-only">Price</legend>
      <ul>
        {ranges.map((range, index) => {
          const on = get("min") === range.min && get("max") === range.max;
          return (
            <li key={range.label}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => set(on ? { min: "", max: "" } : { min: range.min, max: range.max })}
                className={clsx("flex min-h-10 w-full items-center gap-2.5 rounded-[6px] pr-1 text-left hover:text-navy lg:min-h-9", on && "font-semibold text-ink")}
              >
                <span className={clsx("ml-0.5 grid size-5 shrink-0 place-items-center rounded-full border", on ? "border-navy" : "border-[#767f90]")} aria-hidden>
                  {on && <span className="size-2.5 rounded-full bg-navy" />}
                </span>
                <span className="flex-1">{range.label}</span>
                <span className="text-sm font-normal text-muted">{counts[index]}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2.5 flex items-center gap-2">
        <PriceBox label="Lowest price" placeholder="Min" value={min} onChange={setMin} />
        <span className="text-muted" aria-hidden>
          to
        </span>
        <PriceBox label="Highest price" placeholder="Max" value={max} onChange={setMax} />
      </div>
      {wrong && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-bad">
          The first price must be lower than the second.
        </p>
      )}
    </fieldset>
  );
}

function PriceBox({ label, value, onChange, placeholder }: { label: string; value: string; placeholder: string; onChange: (value: string) => void }) {
  return (
    <span className="relative min-w-0 flex-1">
      <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted">৳</span>
      <input aria-label={label} inputMode="numeric" autoComplete="off" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} className="field !min-h-10 !py-1.5 !pl-7 !pr-2" />
    </span>
  );
}

/** One answer from a short list. Pressing the chosen one again clears it. */
export function FilterRadio({ name, label, options }: { name: string; label: string; options: (Option & { icon?: ReactNode })[] }) {
  const { get, set } = useFilter();
  return (
    <div role="group" aria-label={label}>
      {options.map((option) => {
        const on = get(name) === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => set({ [name]: on ? "" : option.value })}
            className={clsx("flex min-h-10 w-full items-center gap-2.5 rounded-[6px] pr-1 text-left hover:text-navy lg:min-h-9", on && "font-semibold text-ink")}
          >
            <span className={clsx("ml-0.5 grid size-5 shrink-0 place-items-center rounded-full border", on ? "border-navy" : "border-[#767f90]")} aria-hidden>
              {on && <span className="size-2.5 rounded-full bg-navy" />}
            </span>
            <span className="flex flex-1 items-center gap-1.5">
              {option.icon}
              {option.label}
            </span>
            <span className="text-sm font-normal text-muted">{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Large choices side by side, for the question people answer first */
export function FilterTabs({ name, options, label, resets = [] }: { name: string; label: string; options: { value: string; label: string }[]; resets?: string[] }) {
  const { get, set } = useFilter();
  const value = get(name);
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => set({ [name]: option.value, ...Object.fromEntries(resets.map((key) => [key, ""])) })}
          className={clsx(
            "-mb-px h-12 shrink-0 border-b-3 px-3.5 font-semibold transition-colors",
            value === option.value ? "border-teal-bright text-navy" : "border-transparent text-body hover:text-navy",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SortSelect({ options }: { options: { value: string; label: string }[] }) {
  const { get, set } = useFilter();
  return (
    <label className="flex items-center gap-2.5">
      <span className="text-[15px] text-muted max-lg:sr-only">Sort by</span>
      <select className="field !min-h-11 truncate !py-2 font-semibold lg:!w-auto" value={get("sort")} onChange={(event) => set({ sort: event.target.value })}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
