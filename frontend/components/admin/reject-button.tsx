"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { reviewPerson } from "@/lib/actions/admin";

const reasons = {
  sellers: ["The document is not clear", "The shop name does not match the document", "Add your trade licence or NID"],
  vets: ["We could not find this BVC number", "The chamber address is not complete", "The name does not match the BVC number"],
};

/** The person sees this reason on the form and can apply again, so it is a must */
export function RejectButton({ kind, id, name }: { kind: "sellers" | "vets"; id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();

  function send() {
    if (reason.trim().length < 5) return setError("Write the reason, so the person can fix it");
    start(async () => {
      const result = await reviewPerson(kind, id, false, reason);
      if (!result.ok) return setError(result.error);
      setOpen(false);
      toast.success(result.message);
    });
  }

  return (
    <>
      <Button look="danger" onClick={() => setOpen(true)}>
        Do not approve
      </Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={`Why not ${name}?`}
        sheet
        footer={
          <Button look="danger" className="w-full" busy={busy} busyText="Sending" onClick={send}>
            Send the reason
          </Button>
        }
      >
        <Field id={`reason-${id}`} label="Reason" hint="They see this and can apply again." error={error}>
          <Textarea
            id={`reason-${id}`}
            rows={3}
            maxLength={300}
            data-autofocus
            value={reason}
            error={error}
            onChange={(event) => {
              setReason(event.target.value);
              setError(undefined);
            }}
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          {reasons[kind].map((text) => (
            <button
              key={text}
              type="button"
              className="min-h-9 rounded-full border border-[#b9c3d3] px-3 text-left text-[15px] text-ink hover:border-navy hover:bg-navy-soft"
              onClick={() => {
                setReason(text);
                setError(undefined);
              }}
            >
              {text}
            </button>
          ))}
        </div>
      </Dialog>
    </>
  );
}
