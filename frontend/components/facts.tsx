import type { ReactNode } from "react";

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map(([name, value]) => (
        <div key={name} className="grid grid-cols-[9.5rem_1fr] gap-3 py-2.5">
          <dt className="text-muted">{name}</dt>
          <dd className="min-w-0 break-words font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
