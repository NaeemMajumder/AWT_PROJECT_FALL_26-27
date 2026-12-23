"use client";

import { Search as SearchIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

/** One search box for pets and products. It remembers which one the person is looking at. */
export function Search() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const input = useRef<HTMLInputElement>(null);
  const [busy, start] = useTransition();
  const inShop = path.startsWith("/shop");
  const typed = path === "/pets" || path === "/shop" ? (params.get("q") ?? "") : "";

  useEffect(() => {
    if (input.current) input.current.value = typed;
  }, [typed]);

  return (
    <form
      role="search"
      action={(form) => {
        const place = form.get("in") === "shop" ? "/shop" : "/pets";
        const q = String(form.get("q") ?? "").trim();
        input.current?.blur();
        start(() => router.push(q ? `${place}?q=${encodeURIComponent(q)}` : place));
      }}
      className="flex h-12 w-full items-stretch rounded-control border-2 border-navy bg-white focus-within:border-teal"
    >
      <label className="sr-only" htmlFor="search-in">
        Search in
      </label>
      <select
        key={inShop ? "shop" : "pets"}
        id="search-in"
        name="in"
        defaultValue={inShop ? "shop" : "pets"}
        className="select-arrow rounded-l-[6px] border-r border-line bg-wash pl-3.5 !pr-8 font-semibold text-ink [background-position:right_0.5rem_center] outline-offset-[-3px]"
      >
        <option value="pets">Pets</option>
        <option value="shop">Shop</option>
      </select>
      <label className="sr-only" htmlFor="search-q">
        Search words
      </label>
      <input
        ref={input}
        id="search-q"
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        defaultValue={typed}
        placeholder="Breed, area or product"
        className="min-w-0 flex-1 px-3.5 text-ink outline-none placeholder:text-[#8b96ab]"
      />
      <button type="submit" aria-label="Search" disabled={busy} className="grid w-13 place-items-center bg-navy text-white hover:bg-navy-deep">
        <SearchIcon className="size-5" />
      </button>
    </form>
  );
}
