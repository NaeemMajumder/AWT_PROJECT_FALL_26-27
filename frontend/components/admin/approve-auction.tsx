"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { reviewAuction } from "@/lib/actions/admin";
import { dhakaInput } from "@/lib/slots";

export function ApproveAuction({ id, title, hours }: { id: string; title: string; hours: number }) {
  const [open, setOpen] = useState(false);
  const [later, setLater] = useState(false);
  const [when, setWhen] = useState("");
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();

  function show() {
    // Tonight at 8 is when most people have time to bid
    setWhen(dhakaInput(20));
    setOpen(true);
  }

  function send() {
    if (later && (!when || new Date(`${when}:00+06:00`).getTime() < Date.now())) return setError("Choose a time that is still to come");
    start(async () => {
      const result = await reviewAuction(id, true, later ? when : "");
      if (!result.ok) return setError(result.error);
      setOpen(false);
      toast.success(result.message);
    });
  }

  return (
    <>
      <Button onClick={show}>Approve</Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="When does it start?"
        sheet
        footer={
          <Button className="w-full" busy={busy} busyText="Approving" onClick={send}>
            Approve the auction
          </Button>
        }
      >
        <p className="mb-4">
          {title}. It runs for {hours} hours after the start.
        </p>
        <div className="space-y-3">
          <Choice name={`start-${id}`} title="Right now" checked={!later} onChange={() => setLater(false)} />
          <Choice name={`start-${id}`} title="At a time I choose" note="People see it as coming up until then" checked={later} onChange={() => setLater(true)} />
          {later && (
            <Field id={`when-${id}`} label="Day and time in Dhaka" error={error}>
              <Input
                id={`when-${id}`}
                type="datetime-local"
                value={when}
                error={error}
                onChange={(event) => {
                  setWhen(event.target.value);
                  setError(undefined);
                }}
              />
            </Field>
          )}
          {!later && error && <p className="font-medium text-bad">{error}</p>}
        </div>
      </Dialog>
    </>
  );
}
