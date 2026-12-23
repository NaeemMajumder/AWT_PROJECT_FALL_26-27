"use client";

import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export interface NavGroup {
  title: string;
  links: { href: string; label: string; count?: number }[];
}

/** One menu for everyone. A seller is also a buyer, so nobody has to switch between two places. */
export function AccountNav({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  const strip = useRef<HTMLUListElement>(null);
  const all = groups.flatMap((group) => group.links);
  const active = all.filter((link) => path === link.href || path.startsWith(link.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // On a phone the row scrolls sideways, so bring the open page into view
  useEffect(() => {
    strip.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);

  return (
    <>
      <nav aria-label="Account" className="max-lg:hidden">
        <div className="sticky top-24 space-y-6">
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="px-3 text-sm font-semibold !text-muted">{group.title}</h2>
              <ul className="mt-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active === link.href ? "page" : undefined}
                      className={clsx("flex min-h-10 items-center justify-between rounded-control px-3", active === link.href ? "bg-navy-soft font-bold text-navy" : "text-ink hover:bg-wash")}
                    >
                      {link.label}
                      <Count value={link.count} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <nav aria-label="Account" className="-mx-4 border-b border-line md:-mx-6 lg:hidden">
        <ul ref={strip} className="no-scrollbar flex gap-1 overflow-x-auto px-4 md:px-6">
          {all.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active === link.href ? "page" : undefined}
                className={clsx("-mb-px flex h-12 items-center gap-1.5 whitespace-nowrap border-b-3 px-2.5 font-semibold", active === link.href ? "border-teal-bright text-navy" : "border-transparent text-body")}
              >
                {link.label}
                <Count value={link.count} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function Count({ value }: { value?: number }) {
  if (!value) return null;
  return <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-sun px-1.5 text-[13px] font-bold text-navy-deep">{value}</span>;
}
