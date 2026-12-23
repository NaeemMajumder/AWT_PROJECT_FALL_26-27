"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useServerForm } from "@/components/forms/use-server-form";
import { Button } from "@/components/ui/button";
import { Choice } from "@/components/ui/choice";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { saveSpecies } from "@/lib/actions/admin";
import { speciesSchema } from "@/lib/schemas";
import type { Species } from "@/types/api";

export function SpeciesButton({ species, groups }: { species?: Species; groups: string[] }) {
  const [open, setOpen] = useState(false);
  const { form, submit, busy, error, problem } = useServerForm(
    speciesSchema,
    {
      name: species?.name ?? "",
      category: species?.category ?? "",
      min_age_weeks: String(species?.min_age_weeks ?? 8),
      vaccination_required: species?.vaccination_required ?? false,
      is_allowed: species?.is_allowed ?? true,
    },
    (values) => saveSpecies(species?.id ?? null, values),
    (_, message, filled) => {
      toast.success(message);
      setOpen(false);
      filled.reset(species ? filled.getValues() : undefined);
    },
  );
  const id = species?.id ?? "new";

  return (
    <>
      <Button look={species ? "outline" : "primary"} size={species ? "sm" : "md"} onClick={() => setOpen(true)}>
        {species ? "Change rules" : "Add an animal"}
      </Button>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        title={species ? `Rules for ${species.name.toLowerCase()}` : "Add an animal"}
        sheet
        footer={
          <Button className="w-full" busy={busy} busyText="Saving" onClick={submit}>
            {species ? "Save rules" : "Add it"}
          </Button>
        }
      >
        <form onSubmit={submit} noValidate className="space-y-5">
          {problem && !error("name") && !error("category") && !error("min_age_weeks") && <Notice tone="bad">{problem}</Notice>}
          {!species && (
            <Field id={`name-${id}`} label="Name" hint="One animal, like Rabbit" error={error("name")}>
              <Input id={`name-${id}`} maxLength={40} data-autofocus error={error("name")} {...form.register("name")} />
            </Field>
          )}
          <Field id={`category-${id}`} label="Group" hint="Like mammal, bird or fish" error={error("category")}>
            <Input id={`category-${id}`} list={`groups-${id}`} maxLength={40} error={error("category")} {...form.register("category")} />
          </Field>
          <datalist id={`groups-${id}`}>
            {groups.map((group) => (
              <option key={group} value={group} />
            ))}
          </datalist>
          <Field id={`age-${id}`} label="Lowest age in weeks" hint="Nobody can list a younger one" error={error("min_age_weeks")}>
            <Input id={`age-${id}`} inputMode="numeric" error={error("min_age_weeks")} {...form.register("min_age_weeks")} />
          </Field>
          <div className="space-y-3">
            <Choice type="checkbox" title="Vaccine is a must" note="A listing without a vaccine is refused" {...form.register("vaccination_required")} />
            <Choice type="checkbox" title="People can list this animal" note="Switch it off for wild or protected animals" {...form.register("is_allowed")} />
          </div>
        </form>
      </Dialog>
    </>
  );
}
