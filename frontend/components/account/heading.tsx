import type { ReactNode } from "react";

export function Heading({ title, note, action }: { title: string; note?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="page-title">{title}</h1>
        {note && <p className="mt-1 max-w-2xl">{note}</p>}
      </div>
      {action}
    </header>
  );
}
