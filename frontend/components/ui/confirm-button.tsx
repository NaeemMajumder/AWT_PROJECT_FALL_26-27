"use client";

import { useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { toast } from "sonner";
import type { Result } from "@/lib/actions/result";
import { Button } from "./button";
import { Dialog } from "./dialog";

interface Props {
  action: () => Promise<Result<unknown>>;
  look?: ComponentProps<typeof Button>["look"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  children: ReactNode;
  /** Leave the question out for steps that are easy to undo */
  title?: string;
  question?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
}

/** A button that runs a server action, asks first when the step can not be undone, and says what happened */
export function ConfirmButton({
  action,
  look = "outline",
  size = "sm",
  className,
  children,
  title,
  question,
  confirmLabel,
  cancelLabel = "Go back",
}: Props) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();

  function go() {
    start(async () => {
      const result = await action();
      setOpen(false);
      if (result.ok) toast.success(result.message);
      else toast.error(result.error);
    });
  }

  return (
    <>
      <Button look={look} size={size} className={className} busy={busy && !open} onClick={() => (title ? setOpen(true) : go())}>
        {children}
      </Button>
      {title && (
        <Dialog
          open={open}
          onClose={() => !busy && setOpen(false)}
          title={title}
          footer={
            <>
              <Button look="outline" onClick={() => setOpen(false)} disabled={busy}>
                {cancelLabel}
              </Button>
              <Button look={look === "danger" ? "danger" : "primary"} busy={busy} onClick={go}>
                {confirmLabel ?? children}
              </Button>
            </>
          }
        >
          <div className="leading-relaxed">{question}</div>
        </Dialog>
      )}
    </>
  );
}
