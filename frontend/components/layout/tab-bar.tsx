"use client";

import Link from "next/link";
import clsx from "clsx";
import { CircleUserRound, Gavel, House, PawPrint, ShoppingBag, ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: House },
  { href: "/pets", label: "Pets", icon: PawPrint },
  { href: "/auctions", label: "Auctions", icon: Gavel },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/cart", label: "Cart", icon: ShoppingCart },
  { href: "/account", label: "Account", icon: CircleUserRound },
];

/** Phones only. These pages have their own button bar in the same place, so the tabs step aside. */
const hidden = [/^\/pets\/[^/]+$/, /^\/shop\/[^/]+$/, /^\/auctions\/[^/]+$/, /^\/cart$/, /^\/checkout$/];

export function TabBar({ cartCount }: { cartCount: number }) {
  const path = usePathname();
  if (hidden.some((rule) => rule.test(path))) return null;

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-6">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={clsx("relative flex h-15 flex-col items-center justify-center gap-0.5 text-[13px] font-medium", active ? "text-navy" : "text-muted")}>
                <Icon className="size-6" strokeWidth={active ? 2.3 : 1.7} aria-hidden />
                {label}
                {href === "/cart" && cartCount > 0 && (
                  <span key={cartCount} className="bump absolute left-1/2 top-1 ml-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-sun px-1 text-xs font-bold text-navy-deep">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
