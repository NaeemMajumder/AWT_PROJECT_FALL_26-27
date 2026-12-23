import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

export function Stats({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-4">{children}</ul>;
}

/** A number with its name. With a link it says where to act on it. */
export function Stat({ label, value, href, alert }: { label: string; value: ReactNode; href?: string; alert?: boolean }) {
  const inside = (
    <>
      <span className="block text-[15px] text-muted">{label}</span>
      <span className={clsx("mt-0.5 block text-2xl font-bold leading-tight", alert ? "text-wait" : "text-ink")}>{value}</span>
    </>
  );
  return (
    <li className="bg-white">
      {href ? (
        <Link href={href} className="block h-full p-4 outline-offset-[-3px] hover:bg-navy-soft">
          {inside}
        </Link>
      ) : (
        <div className="p-4">{inside}</div>
      )}
    </li>
  );
}
