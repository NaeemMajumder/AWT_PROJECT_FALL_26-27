import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

export function Stats({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-4">{children}</dl>;
}

/** A number with its name. With a link it says where to act on it. */
export function Stat({ label, value, href, alert }: { label: string; value: ReactNode; href?: string; alert?: boolean }) {
  const inside = (
    <>
      <dt className="text-[15px] text-muted">{label}</dt>
      <dd className={clsx("mt-0.5 text-2xl font-bold leading-tight", alert ? "text-wait" : "text-ink")}>{value}</dd>
    </>
  );
  return href ? (
    <Link href={href} className="block bg-white p-4 outline-offset-[-3px] hover:bg-navy-soft">
      {inside}
    </Link>
  ) : (
    <div className="bg-white p-4">{inside}</div>
  );
}
