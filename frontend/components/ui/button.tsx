import Link from "next/link";
import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Look = "primary" | "teal" | "outline" | "plain" | "danger" | "sun";
type Size = "sm" | "md" | "lg";

const looks: Record<Look, string> = {
  primary: "bg-navy text-white hover:bg-navy-deep",
  teal: "bg-teal text-white hover:bg-[#03636f]",
  outline: "border border-[#b9c3d3] bg-white text-ink hover:border-navy hover:bg-navy-soft",
  plain: "text-navy hover:bg-navy-soft",
  danger: "border border-bad/40 bg-white text-bad hover:bg-bad-soft",
  sun: "bg-sun text-navy-deep hover:bg-[#ffb514]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-9 px-3 text-[15px]",
  md: "min-h-11 px-4.5 text-base",
  lg: "min-h-13 px-6 text-[17px]",
};

export function buttonClass(look: Look = "primary", size: Size = "md", className?: string) {
  return clsx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-semibold leading-none transition-colors duration-150",
    "disabled:border-line disabled:bg-line disabled:text-muted",
    looks[look],
    sizes[size],
    className,
  );
}

interface ButtonProps extends ComponentProps<"button"> {
  look?: Look;
  size?: Size;
  /** Shows a spinner and blocks a second click */
  busy?: boolean;
  busyText?: string;
  children: ReactNode;
}

export function Button({ look, size, busy, busyText, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(look, size, clsx(busy && "!cursor-progress", className))}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy && <LoaderCircle className="size-4.5 animate-spin" aria-hidden />}
      {busy && busyText ? busyText : children}
    </button>
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  look?: Look;
  size?: Size;
}

export function ButtonLink({ look, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(look, size, className as string)} {...rest} />;
}
