import Link from "next/link";
import clsx from "clsx";

/** Tabs that are links, so Back works and the address can be shared */
export function Tabs({ label, tabs, active }: { label: string; active: string; tabs: { value: string; label: string; count?: number; href: string }[] }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 mb-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
      {tabs.map((tab) => (
        <Link
          key={tab.value}
          href={tab.href}
          aria-current={active === tab.value ? "page" : undefined}
          className={clsx("-mb-px flex h-12 shrink-0 items-center gap-1.5 border-b-3 px-3 font-semibold", active === tab.value ? "border-teal-bright text-navy" : "border-transparent text-body hover:text-navy")}
        >
          {tab.label}
          {tab.count !== undefined && <span className={clsx("text-[15px] font-normal", active === tab.value ? "text-body" : "text-muted")}>{tab.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
