import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Says why the page is empty and gives the next step */
export function Empty({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-panel border border-dashed border-[#c3ccda] px-6 py-14 text-center">
      <Icon className="mx-auto size-9 text-teal" strokeWidth={1.6} aria-hidden />
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      {children && <p className="mx-auto mt-1.5 max-w-md text-body">{children}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
