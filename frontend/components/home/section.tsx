import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ title, note, href, link, children }: { title: string; note?: string; href: string; link: string; children: ReactNode }) {
  return (
    <section className="shell mt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="section-title">{title}</h2>
          {note && <p className="mt-1 text-body">{note}</p>}
        </div>
        <Link href={href} className="text-link py-1">
          {link}
        </Link>
      </div>
      {children}
    </section>
  );
}

// Eight cards leave a hole in a row of three, so tablets show six
export const grid = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:max-lg:*:nth-[n+7]:hidden md:gap-x-5 lg:grid-cols-4";
