import clsx from "clsx";
import { CircleAlert, CircleCheck, Clock3, Info } from "lucide-react";
import type { ReactNode } from "react";

const looks = {
  info: { icon: Info, className: "bg-navy-soft text-navy" },
  good: { icon: CircleCheck, className: "bg-good-soft text-good" },
  wait: { icon: Clock3, className: "bg-wait-soft text-wait" },
  bad: { icon: CircleAlert, className: "bg-bad-soft text-bad" },
};

export function Notice({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: keyof typeof looks;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const { icon: Icon, className: look } = looks[tone];
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={clsx("flex gap-3 rounded-control p-4", look, className)}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx("text-ink", title ? "mt-0.5" : "")}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
