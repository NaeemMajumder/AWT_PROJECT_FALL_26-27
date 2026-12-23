"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, MoneyInput, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { updatePet } from "@/lib/actions/pets";
import { DISTRICTS } from "@/lib/constants";
import { petUpdateSchema } from "@/lib/schemas";
import type { Pet } from "@/types/api";
import { useServerForm } from "./use-server-form";

export function PetEditForm({ pet }: { pet: Pet }) {
  const router = useRouter();
  const adoption = pet.listing_type === "adoption";
  const { form, submit, busy, error, problem } = useServerForm(
    petUpdateSchema,
    { title: pet.title, breed: pet.breed, district: pet.district, area: pet.area, vaccinated: pet.vaccinated ? "yes" : "no", price: String(Number(pet.price)) },
    (values) => updatePet(pet.id, adoption, values),
    (_, message, filled) => {
      toast.success(message);
      filled.reset(filled.getValues());
      router.refresh();
    },
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {problem && <Notice tone="bad">{problem}</Notice>}
      <Field id="title" label="Title" error={error("title")}>
        <Input id="title" maxLength={80} error={error("title")} {...form.register("title")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="breed" label="Breed" error={error("breed")}>
          <Input id="breed" maxLength={60} error={error("breed")} {...form.register("breed")} />
        </Field>
        <Field id="vaccinated" label="Vaccinated?" error={error("vaccinated")}>
          <Select id="vaccinated" {...form.register("vaccinated")}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </Select>
        </Field>
        <Field id="district" label="District" error={error("district")}>
          <Select id="district" error={error("district")} {...form.register("district")}>
            {DISTRICTS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Field>
        <Field id="area" label="Area" error={error("area")}>
          <Input id="area" maxLength={80} error={error("area")} {...form.register("area")} />
        </Field>
        {!adoption && (
          <Field id="price" label="Price" error={error("price")}>
            <MoneyInput id="price" error={error("price")} {...form.register("price")} />
          </Field>
        )}
      </div>
      <Button type="submit" busy={busy} busyText="Saving" disabled={!form.formState.isDirty}>
        {form.formState.isDirty ? "Save changes" : "Nothing changed yet"}
      </Button>
    </form>
  );
}
