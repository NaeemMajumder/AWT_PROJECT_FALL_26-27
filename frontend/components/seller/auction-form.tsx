"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useServerForm } from "@/components/forms/use-server-form";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, MoneyInput, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { requestAuction } from "@/lib/actions/auctions";
import { MIN_START_PRICE } from "@/lib/constants";
import { taka } from "@/lib/format";
import { auctionSchema } from "@/lib/schemas";

export function AuctionButton({ pets }: { pets: { id: string; title: string; price: number }[] }) {
  const [open, setOpen] = useState(false);
  const { form, submit, busy, error, problem } = useServerForm(auctionSchema, { pet_id: "", start_price: String(MIN_START_PRICE), duration_hours: "24" }, requestAuction, (_, message, filled) => {
    toast.success(message);
    setOpen(false);
    filled.reset();
  });

  return (
    <>
      <Button onClick={() => setOpen(true)}>Start an auction</Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="Start an auction"
        sheet
        footer={
          pets.length > 0 && (
            <Button className="w-full" busy={busy} busyText="Sending" onClick={submit}>
              Send for approval
            </Button>
          )
        }
      >
        {pets.length === 0 ? (
          <p>You need a pet that is for sale and live. Pets that are being checked or already in an auction can not be used.</p>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5">
            {problem && !error("pet_id") && !error("start_price") && !error("duration_hours") && <Notice tone="bad">{problem}</Notice>}
            <Field id="pet_id" label="Which pet?" error={error("pet_id")}>
              <Select id="pet_id" error={error("pet_id")} {...form.register("pet_id")}>
                <option value="">Choose</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.title}, {taka(pet.price)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="start_price" label="Starting price" hint={`At least ${taka(MIN_START_PRICE)}. A lower start brings more bidders.`} error={error("start_price")}>
              <MoneyInput id="start_price" error={error("start_price")} {...form.register("start_price")} />
            </Field>
            <Field id="duration_hours" label="How long?" error={error("duration_hours")}>
              <Select id="duration_hours" {...form.register("duration_hours")}>
                {[6, 12, 24, 36, 48].map((hours) => (
                  <option key={hours} value={hours}>
                    {hours} hours
                  </option>
                ))}
              </Select>
            </Field>
            <p className="text-[15px] text-muted">While the auction runs the pet can not be sold the normal way.</p>
          </form>
        )}
      </Dialog>
    </>
  );
}
