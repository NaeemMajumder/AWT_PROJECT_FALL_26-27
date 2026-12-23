import clsx from "clsx";
import { CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** A label, the control, then either a hint or the problem. The error always sits under its own field. */
export function Field({ id, label, hint, error, optional, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error ? <FieldError id={id}>{error}</FieldError> : hint ? <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-bad">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

function describe(id?: string, error?: string) {
  return id ? (error ? `${id}-error` : `${id}-hint`) : undefined;
}

export function Input({ error, className, ...rest }: ComponentProps<"input"> & { error?: string }) {
  return (
    <input
      className={clsx("field", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describe(rest.id, error)}
      {...rest}
    />
  );
}

export function Textarea({ error, className, ...rest }: ComponentProps<"textarea"> & { error?: string }) {
  return (
    <textarea
      rows={4}
      className={clsx("field resize-y leading-relaxed", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describe(rest.id, error)}
      {...rest}
    />
  );
}

export function Select({ error, className, ...rest }: ComponentProps<"select"> & { error?: string }) {
  return (
    <select
      className={clsx("field", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describe(rest.id, error)}
      {...rest}
    />
  );
}

/** Taka amounts. A text box with a number keypad, so the scroll wheel never changes the value. */
export function MoneyInput({ error, className, ...rest }: ComponentProps<"input"> & { error?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-lg font-semibold text-muted">৳</span>
      <Input inputMode="numeric" autoComplete="off" error={error} className={clsx("!pl-9", className)} {...rest} />
    </div>
  );
}
