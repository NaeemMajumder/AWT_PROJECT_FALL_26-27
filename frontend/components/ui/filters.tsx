"use client";

import clsx from "clsx";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

/** Changes one filter in the address and goes back to page 1. The address holds everything, so Back and sharing work. */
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
    start(() => router.replace(`${path}?${next}`, { scroll: false }));
  }

  return { get: (key: string) => params.get(key) ?? "", set, busy };
}

/** Filters sit beside the list on a computer and open in a sheet on a phone */
export function FilterPanel({ active, total, noun, children }: { active: number; total: number; noun: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="max-lg:hidden">{children}</div>
      <Button look="outline" className="w-full lg:hidden" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="size-5" aria-hidden />
        Filters{active > 0 && ` (${active})`}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        sheet
        footer={
          <Button className="w-full" onClick={() => setOpen(false)}>
            Show {total} {noun}
          </Button>
        }
      >
        {children}
      </Dialog>
    </>
  );
}

export function FilterSelect({ name, label, ...rest }: ComponentProps<"select"> & { name: string; label: string }) {
  const { get, set, busy } = useFilter();
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-semibold text-ink">{label}</span>
      <select className={clsx("field", busy && "opacity-60")} value={get(name)} onChange={(event) => set({ [name]: event.target.value })} {...rest} />
    </label>
  );
}

export function FilterCheck({ name, children }: { name: string; children: ReactNode }) {
  const { get, set } = useFilter();
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 font-medium text-ink">
      <input type="checkbox" className="size-5 accent-navy" checked={!!get(name)} onChange={(event) => set({ [name]: event.target.checked ? "1" : "" })} />
      {children}
    </label>
  );
}

/** Waits until the person stops typing before it searches */
export function FilterText({ name, label, hint, prefix, ...rest }: ComponentProps<"input"> & { name: string; label: string; hint?: string; prefix?: string }) {
  const { get, set } = useFilter();
  const current = get(name);
  const [text, setText] = useState(current);
  const [last, setLast] = useState(current);
  if (current !== last) {
    setLast(current);
    setText(current);
  }

  useEffect(() => {
    if (text === current) return;
    const timer = setTimeout(() => set({ [name]: text.trim() }), 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-semibold text-ink">{label}</span>
      <span className="relative block">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-semibold text-muted">{prefix}</span>}
        <input className={clsx("field", prefix && "!pl-9")} value={text} onChange={(event) => setText(event.target.value)} {...rest} />
      </span>
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

/** Large choices side by side, for the filter people use most */
export function FilterTabs({ name, options, label }: { name: string; label: string; options: { value: string; label: string }[] }) {
  const { get, set } = useFilter();
  const value = get(name);
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => set({ [name]: option.value })}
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
      <span className="text-[15px] text-muted max-sm:sr-only">Sort by</span>
      <select className="field !w-auto !min-h-11 !py-2 font-semibold" value={get("sort")} onChange={(event) => set({ sort: event.target.value })}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

