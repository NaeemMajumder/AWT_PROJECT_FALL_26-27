"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox, Choice } from "@/components/ui/choice";
import { Field, Input, MoneyInput, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { createPet } from "@/lib/actions/pets";
import { DISTRICTS } from "@/lib/constants";
import { many } from "@/lib/format";
import { petSchema } from "@/lib/schemas";
import type { Species } from "@/types/api";
import { usePhotos } from "./use-photos";
import { useServerForm } from "./use-server-form";
import { VideoField } from "./video-field";

export function PetForm({ species, canSell, today }: { species: Species[]; canSell: boolean; today: string }) {
  const router = useRouter();
  const photos = usePhotos();
  const { form, submit, busy, error, problem } = useServerForm(
    petSchema,
    {
      listing_type: canSell ? "sale" : "adoption",
      species_id: "",
      title: "",
      breed: "",
      gender: "unknown",
      birth_date: "",
      vaccinated: "" as "yes",
      is_rescue: false,
      district: "",
      area: "",
      price: "",
      video_url: "",
    },
    async (values) => {
      const result = await createPet(values, photos.files);
      if (!result.ok) photos.setError(result.fields?.photo);
      return result;
    },
    (_, message) => {
      toast.success(message);
      router.push("/account/pets?new=1");
    },
  );
  const [type, kindId, link] = useWatch({ control: form.control, name: ["listing_type", "species_id", "video_url"] });
  const kind = species.find((item) => item.id === kindId);

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-10">
      {problem && <Notice tone="bad">{problem}</Notice>}

      <fieldset>
        <legend className="mb-3 text-lg font-bold text-ink">What do you want to do?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice title="Sell a pet" note={canSell ? "You set the price" : "Only for approved sellers"} value="sale" disabled={!canSell} {...form.register("listing_type")} />
          <Choice title="Find it a new home" note="Free adoption, you choose who takes it" value="adoption" {...form.register("listing_type")} />
        </div>
        {!canSell && (
          <p className="mt-3">
            Want to sell?{" "}
            <Link href="/apply/seller" className="text-link">
              Become a seller first
            </Link>
          </p>
        )}
      </fieldset>

      <section>
        <h2 className="text-lg font-bold">Photos and video</h2>
        <p className="mb-3 mt-1">Show the whole pet, the face and one from the side, in daylight.</p>
        <PhotoPicker id="photos" {...photos.picker} />
        <div className="mt-5">
          <VideoField link={link} error={error("video_url")} {...form.register("video_url")} />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-bold">About the pet</h2>
        <Field
          id="species_id"
          label="What is it?"
          error={error("species_id")}
          hint={
            kind &&
            `${many(kind.name).replace(/^./, (letter) => letter.toUpperCase())} must be at least ${kind.min_age_weeks} weeks old${kind.vaccination_required ? " and vaccinated" : ""}.`
          }
        >
          <Select id="species_id" error={error("species_id")} {...form.register("species_id")}>
            <option value="">Choose</option>
            {species.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="title" label="Title" hint="What people see first, like “Persian kitten, 3 months, very calm”" error={error("title")}>
          <Input id="title" maxLength={80} error={error("title")} {...form.register("title")} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="breed" label="Breed" hint="For a local breed write Deshi" error={error("breed")}>
            <Input id="breed" maxLength={60} error={error("breed")} {...form.register("breed")} />
          </Field>
          <Field id="gender" label="Gender" error={error("gender")}>
            <Select id="gender" {...form.register("gender")}>
              <option value="unknown">Not sure</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
          </Field>
          <Field id="birth_date" label="Birth date" hint="A close guess is fine" error={error("birth_date")}>
            <Input id="birth_date" type="date" max={today} error={error("birth_date")} {...form.register("birth_date")} />
          </Field>
          <Field id="vaccinated" label="Vaccinated?" error={error("vaccinated")}>
            <Select id="vaccinated" error={error("vaccinated")} {...form.register("vaccinated")}>
              <option value="">Choose</option>
              <option value="yes">Yes, I have the card</option>
              <option value="no">No</option>
            </Select>
          </Field>
        </div>
        {type === "adoption" && <Checkbox {...form.register("is_rescue")}>This is a rescued animal</Checkbox>}
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-bold">{type === "sale" ? "Place and price" : "Place"}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="district" label="District" error={error("district")}>
            <Select id="district" error={error("district")} {...form.register("district")}>
              <option value="">Choose</option>
              {DISTRICTS.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </Select>
          </Field>
          <Field id="area" label="Area" hint="Not the full address, like Mirpur 10" error={error("area")}>
            <Input id="area" maxLength={80} error={error("area")} {...form.register("area")} />
          </Field>
          {type === "sale" && (
            <Field id="price" label="Price" error={error("price")}>
              <MoneyInput id="price" error={error("price")} {...form.register("price")} />
            </Field>
          )}
        </div>
      </section>

      <div className="border-t border-line pt-6">
        <Button type="submit" size="lg" className="w-full sm:w-auto" busy={busy || photos.loading} busyText={photos.loading ? "Getting the photos ready" : "Sending"}>
          Send for checking
        </Button>
        <p className="mt-3 text-[15px] text-muted">Our team looks at every pet before it goes live. You see the answer in your listings.</p>
      </div>
    </form>
  );
}
