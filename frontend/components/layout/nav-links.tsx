"use client";

import Link from "next/link";
import clsx from "clsx";
import { usePathname, useSearchParams } from "next/navigation";

const links = [
  { href: "/pets?for=buy", label: "Buy a pet" },
  { href: "/pets?for=adopt", label: "Adopt" },
  { href: "/auctions", label: "Auctions" },
  { href: "/shop", label: "Food and supplies" },
  { href: "/vets", label: "Book a vet" },
  { href: "/help", label: "How it works" },
];

export function NavLinks() {
  const path = usePathname();
  const params = useSearchParams();

  function active(href: string) {
    const [place, query] = href.split("?");
    if (!query) return path === place || path.startsWith(place + "/");
    return path === place && params.get("for") === query.split("=")[1];
  }

  return (
    <ul className="flex items-stretch gap-5 lg:gap-7">
      {links.map((link) => (
        <li key={link.href} className={link.href === "/help" ? "max-lg:hidden" : undefined}>
          <Link
            href={link.href}
            aria-current={active(link.href) ? "page" : undefined}
            className={clsx(
              "flex h-12 items-center whitespace-nowrap border-b-3 border-t-3 border-t-transparent font-semibold transition-colors",
              active(link.href) ? "border-b-teal-bright text-navy" : "border-b-transparent text-body hover:text-navy",
            )}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
