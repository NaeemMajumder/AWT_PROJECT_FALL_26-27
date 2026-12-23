"use client";

import Image from "next/image";
import clsx from "clsx";
import { ArrowUpLeft, Clock3, Search as SearchIcon, Stethoscope, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import { KindIcon } from "@/components/photo";
import type { Suggestion } from "@/lib/suggest";

const SAVED = "pb_searches";
const POPULAR = ["Puppy", "Persian cat", "Cat food", "Adopt a kitten"];

/**
 * One box for everything. Suggestions come from the database while the person types.
 * Up and down move through the list, Enter opens the marked one, Escape closes it.
 */
const resultsFor = (words: string) => `/search?q=${encodeURIComponent(words)}`;

export function Search() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const id = useId();
  const box = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [busy, start] = useTransition();
  const current = ["/search", "/pets", "/shop", "/vets"].includes(path) ? (params.get("q") ?? "") : "";
  const [text, setText] = useState(current);
  const [seen, setSeen] = useState(path + current);
  const [open, setOpen] = useState(false);
  const [mark, setMark] = useState(-1);
  const [found, setFound] = useState<{ q: string; list: Suggestion[] }>({ q: "", list: [] });
  const [recent, setRecent] = useState<string[]>([]);

  if (seen !== path + current) {
    setSeen(path + current);
    setText(current);
    setOpen(false);
  }

  const q = text.trim();
  const typing = q.length >= 2;

  useEffect(() => {
    if (!open || !typing) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const answer = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: stop.signal });
        if (answer.ok) setFound({ q, list: await answer.json() });
      } catch {
        // A newer search replaced this one, or the network is down. The box still works without suggestions.
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [q, open, typing]);

  useEffect(() => {
    if (!open) return;
    const click = (event: PointerEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", click);
    return () => document.removeEventListener("pointerdown", click);
  }, [open]);

  const show = useCallback(() => {
    setRecent(read());
    setMark(-1);
    setOpen(true);
  }, []);

  function go(href: string, remember?: string) {
    if (remember) save(remember);
    setOpen(false);
    input.current?.blur();
    start(() => router.push(href));
  }

  const search = (words: string) => go(resultsFor(words), words);

  const rows: { key: string; href: string; words: string; fill?: string; node: React.ReactNode }[] = typing
    ? found.list.map((item) => ({
        key: item.href,
        href: item.href,
        words: q,
        node: <Row item={item} search={found.q} />,
      }))
    : [...recent, ...POPULAR.filter((word) => !recent.includes(word))].slice(0, 6).map((word) => ({
        key: word,
        href: resultsFor(word),
        words: word,
        fill: word,
        node: (
          <>
            {recent.includes(word) ? <Clock3 className="size-5 shrink-0 text-muted" aria-hidden /> : <SearchIcon className="size-5 shrink-0 text-muted" aria-hidden />}
            <span className="min-w-0 flex-1 truncate font-medium text-ink">{word}</span>
          </>
        ),
      }));

  function keys(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!open) return show();
    if (rows.length) setMark((now) => (event.key === "ArrowDown" ? (now + 2 > rows.length ? -1 : now + 1) : now < 0 ? rows.length - 1 : now - 1));
  }

  const visible = open && rows.length > 0;

  return (
    <form
      ref={box}
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (visible && mark >= 0) go(rows[mark].href, rows[mark].words);
        else if (q) search(q);
        else input.current?.focus();
      }}
    >
      {visible && <div className="fixed inset-0 z-0 bg-navy-deep/35 [animation:fade-in_140ms_ease-out]" onPointerDown={() => setOpen(false)} aria-hidden />}
      <div className="relative z-10 flex h-12 items-stretch overflow-hidden rounded-control border-2 border-navy bg-white focus-within:border-teal">
        <label className="sr-only" htmlFor={id}>
          Search pets, food and vets
        </label>
        <input
          ref={input}
          id={id}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={visible}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={visible && mark >= 0 ? `${id}-${mark}` : undefined}
          value={text}
          maxLength={60}
          placeholder="Search pets, food and vets"
          onFocus={show}
          onClick={() => !open && show()}
          onChange={(event) => {
            setText(event.target.value);
            setMark(-1);
            setOpen(true);
          }}
          onKeyDown={keys}
          className="min-w-0 flex-1 px-4 text-ink outline-none placeholder:text-[#6f7b92]"
        />
        {text && (
          <button
            type="button"
            aria-label="Clear the search"
            onClick={() => {
              setText("");
              input.current?.focus();
            }}
            className="grid w-10 place-items-center text-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        )}
        <button type="submit" aria-label="Search" disabled={busy} className="grid w-13 place-items-center bg-navy text-white hover:bg-navy-deep">
          <SearchIcon className="size-5" />
        </button>
      </div>

      {visible && (
        <div className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-panel border border-line bg-white py-2 shadow-[0_16px_40px_rgb(7_26_73/0.22)] [animation:dialog-in_140ms_ease-out]">
          {!typing && <p className="px-4 pb-1 pt-1.5 text-sm text-muted">{recent.length ? "Your last searches and ideas" : "People often search for"}</p>}
          <ul id={`${id}-list`} role="listbox" aria-label="Suggestions">
            {rows.map((row, index) => (
              <li
                key={row.key}
                id={`${id}-${index}`}
                role="option"
                aria-selected={mark === index}
                onPointerMove={(event) => event.pointerType === "mouse" && setMark(index)}
                onClick={() => go(row.href, row.words)}
                className={clsx("flex min-h-12 cursor-pointer items-center gap-3 px-4 py-1.5", mark === index && "bg-navy-soft")}
              >
                {row.node}
                {row.fill && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Put ${row.fill} in the box`}
                    className="-mr-2 grid size-10 shrink-0 place-items-center rounded-control text-muted hover:text-navy"
                    onClick={(event) => {
                      event.stopPropagation();
                      setText(row.fill + " ");
                      input.current?.focus();
                    }}
                  >
                    <ArrowUpLeft className="size-4.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {typing && (
            <button type="submit" onClick={() => setMark(-1)} className="mt-1 flex min-h-11 w-full items-center gap-3 border-t border-line px-4 pt-1 text-left font-semibold text-teal hover:underline">
              See all results for “{q}”
            </button>
          )}
        </div>
      )}
    </form>
  );
}

function Row({ item, search }: { item: Suggestion; search: string }) {
  if (item.type === "shortcut") {
    return (
      <>
        <SearchIcon className="size-5 shrink-0 text-muted" aria-hidden />
        <span className="min-w-0 flex-1 truncate">
          <Marked text={item.text} search={search} />
        </span>
        <span className="shrink-0 text-sm text-muted">{item.note}</span>
      </>
    );
  }
  return (
    <>
      <span className="relative -ml-1.5 grid size-10 shrink-0 place-items-center overflow-hidden rounded-[6px] bg-teal-soft text-teal">
        {item.image ? <Image src={item.image} alt="" fill sizes="40px" className="object-cover" /> : item.type === "vet" ? <Stethoscope className="size-5" aria-hidden /> : <KindIcon kind={item.kind} className="size-5" />}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate">
          <Marked text={item.text} search={search} />
        </span>
        <span className="block truncate text-sm text-muted">{item.note}</span>
      </span>
    </>
  );
}

/** The part people did not type yet is bold, because that is what tells the lines apart */
function Marked({ text, search }: { text: string; search: string }) {
  const at = text.toLowerCase().indexOf(search.toLowerCase());
  if (at < 0 || !search) return <span className="font-semibold text-ink">{text}</span>;
  return (
    <span className="text-ink">
      <b className="font-semibold">{text.slice(0, at)}</b>
      {text.slice(at, at + search.length)}
      <b className="font-semibold">{text.slice(at + search.length)}</b>
    </span>
  );
}

function read(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(list) ? list.filter((word) => typeof word === "string").slice(0, 4) : [];
  } catch {
    return [];
  }
}

function save(word: string) {
  try {
    localStorage.setItem(SAVED, JSON.stringify([word, ...read().filter((old) => old.toLowerCase() !== word.toLowerCase())].slice(0, 4)));
  } catch {
    // Private windows can refuse to save. Searching still works.
  }
}
