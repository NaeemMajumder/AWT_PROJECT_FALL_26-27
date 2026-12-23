import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

interface ChoiceProps extends Omit<ComponentProps<"input">, "title"> {
  title: ReactNode;
  note?: ReactNode;
  type?: "radio" | "checkbox";
}

/** A radio or checkbox with a target big enough for a thumb */
export function Choice({ title, note, type = "radio", className, ...rest }: ChoiceProps) {
  return (
    <label
      className={clsx(
        "flex cursor-pointer items-start gap-3 rounded-control border border-[#b9c3d3] bg-white p-3.5 transition-colors",
        "hover:border-navy has-checked:border-navy has-checked:bg-navy-soft has-checked:shadow-[inset_0_0_0_1px_var(--color-navy)]",
        "has-disabled:cursor-not-allowed has-disabled:border-line has-disabled:bg-wash has-disabled:text-muted",
        "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-bright",
        className,
      )}
    >
      <input type={type} className="mt-0.5 size-5 shrink-0 accent-navy outline-none" {...rest} />
      <span>
        <span className="block font-semibold leading-snug text-ink">{title}</span>
        {note && <span className="mt-0.5 block text-sm leading-snug text-muted">{note}</span>}
      </span>
    </label>
  );
}

export function Checkbox({ children, className, ...rest }: ComponentProps<"input"> & { children: ReactNode }) {
  return (
    <label className={clsx("flex min-h-9 cursor-pointer items-center gap-2.5 text-ink", className)}>
      <input type="checkbox" className="size-5 shrink-0 accent-navy" {...rest} />
      <span>{children}</span>
    </label>
  );
}
