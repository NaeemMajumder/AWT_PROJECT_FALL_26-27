"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useServerForm } from "@/components/forms/use-server-form";
import { sendRequest } from "@/lib/actions/requests";
import { requestSchema } from "@/lib/schemas";

interface Props {
  petId: string;
  adoption: boolean;
  loggedIn: boolean;
  /** Fixed at the bottom of a phone screen */
  bar?: boolean;
}

const starters = {
  adoption: ["We live in ", "We have had pets before", "Someone is home all day"],
  purchase: ["Can I see it this week?", "Is the vaccine card ready?", "This is my first pet"],
};

export function RequestPanel({ petId, adoption, loggedIn, bar }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const type = adoption ? ("adoption" as const) : ("purchase" as const);
  const { form, submit, busy, error, problem } = useServerForm(requestSchema, { pet_id: petId, type, message: "" }, sendRequest, () => {
    setSent(true);
  });
  function close() {
    setOpen(false);
    if (sent) router.refresh();
  }

  const label = adoption ? "Ask to adopt" : "Ask to buy";

  if (!loggedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/pets/${petId}`)}`} className={buttonClass("sun", "lg", bar ? "flex-1" : "w-full")}>
        Log in to {adoption ? "adopt" : "buy"}
      </Link>
    );
  }

  return (
    <>
      <Button look="sun" size="lg" className={bar ? "flex-1" : "w-full"} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title={sent ? "Request sent" : label}
        sheet
        footer={
          sent ? (
            <>
              <Button look="outline" onClick={close}>
                Close
              </Button>
              <Link href="/account/requests" className={buttonClass()}>
                See my requests
              </Link>
            </>
          ) : (
            <Button className="w-full" busy={busy} busyText="Sending" onClick={submit}>
              Send request
            </Button>
          )
        }
      >
        {sent ? (
          <p className="text-[17px]">
            The owner reads it next. We put the answer in your notifications.
            {!adoption && " If they say yes, you have 24 hours to pay before the pet goes back on sale."}
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <p>
              {adoption
                ? "Tell the owner about your home. They choose who takes the pet."
                : "Say hello and ask what you want to know. You do not pay anything now."}
            </p>
            {problem && !error("message") && (
              <Notice tone="bad" className="mt-4">
                {problem}
              </Notice>
            )}
            <Field id="message" label="Your message" error={error("message")} className="mt-4">
              <Textarea id="message" rows={5} maxLength={1000} data-autofocus error={error("message")} {...form.register("message")} />
            </Field>
            <div className="mt-3 flex flex-wrap gap-2">
              {starters[type].map((text) => (
                <button
                  key={text}
                  type="button"
                  className="min-h-9 rounded-full border border-[#b9c3d3] px-3 text-[15px] text-ink hover:border-navy hover:bg-navy-soft"
                  onClick={() => {
                    const now = form.getValues("message").trim();
                    form.setValue("message", (now ? now + (/[.?!]$/.test(now) ? " " : ". ") : "") + text, { shouldDirty: true });
                    form.setFocus("message");
                  }}
                >
                  {text.trim()}
                </button>
              ))}
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
