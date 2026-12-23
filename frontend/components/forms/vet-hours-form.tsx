"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Field, FieldError, Input, MoneyInput, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { saveVetProfile } from "@/lib/actions/seller";
import { vetProfileSchema } from "@/lib/schemas";
import type { VetProfile } from "@/types/api";
import { useServerForm } from "./use-server-form";

export function VetHoursForm({ vet }: { vet: VetProfile }) {
  const router = useRouter();
  const { form, submit, busy, error, problem } = useServerForm(
    vetProfileSchema,
    {
      specialisation: vet.specialisation,
      chamber_address: vet.chamber_address,
      fee: String(Number(vet.fee)),
      work_start: vet.work_start.slice(0, 5),
      work_end: vet.work_end.slice(0, 5),
      slot_minutes: String(vet.slot_minutes),
      modes: vet.modes,
    },
    saveVetProfile,
    (_, message, filled) => {
      toast.success(message);
      filled.reset(filled.getValues());
      router.refresh();
    },
  );
  const lengths = [...new Set([15, 20, 30, 45, 60, vet.slot_minutes])].sort((a, b) => a - b);

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-7">
      {problem && !Object.keys(form.formState.errors).some((key) => key !== "root") && <Notice tone="bad">{problem}</Notice>}
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="work_start" label="Start of the day" error={error("work_start")}>
          <Input id="work_start" type="time" step={900} error={error("work_start")} {...form.register("work_start")} />
        </Field>
        <Field id="work_end" label="End of the day" error={error("work_end")}>
          <Input id="work_end" type="time" step={900} error={error("work_end")} {...form.register("work_end")} />
        </Field>
        <Field id="slot_minutes" label="One visit takes" error={error("slot_minutes")}>
          <Select id="slot_minutes" {...form.register("slot_minutes")}>
            {lengths.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field id="fee" label="Fee for one visit" hint="Write 0 if it is free" error={error("fee")} className="max-w-60">
        <MoneyInput id="fee" error={error("fee")} {...form.register("fee")} />
      </Field>
      <fieldset>
        <legend className="mb-2 font-semibold text-ink">How can people meet you?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice type="checkbox" title="Video call" value="online" {...form.register("modes")} />
          <Choice type="checkbox" title="At the chamber" value="chamber" {...form.register("modes")} />
        </div>
        {error("modes") && <FieldError id="modes">{error("modes")}</FieldError>}
      </fieldset>
      <Field id="specialisation" label="What do you treat?" error={error("specialisation")}>
        <Input id="specialisation" maxLength={80} error={error("specialisation")} {...form.register("specialisation")} />
      </Field>
      <Field id="chamber_address" label="Chamber address" error={error("chamber_address")}>
        <Input id="chamber_address" maxLength={160} error={error("chamber_address")} {...form.register("chamber_address")} />
      </Field>
      <Button type="submit" size="lg" busy={busy} busyText="Saving" disabled={!form.formState.isDirty}>
        {form.formState.isDirty ? "Save changes" : "Nothing changed yet"}
      </Button>
    </form>
  );
}
