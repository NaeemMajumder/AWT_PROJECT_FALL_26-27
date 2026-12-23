import clsx from "clsx";
import { initials } from "@/lib/format";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={clsx("grid size-11 shrink-0 place-items-center rounded-full bg-teal-soft text-[15px] font-bold text-teal", className)}
    >
      {initials(name)}
    </span>
  );
}
