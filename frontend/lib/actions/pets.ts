"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { petSchema, petUpdateSchema } from "@/lib/schemas";
import { invalid, run, type Result } from "@/lib/actions/result";
import type { Pet } from "@/types/api";

export async function createPet(input: unknown, photo: File | null): Promise<Result<string>> {
  const form = petSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  if (photo && (!["image/jpeg", "image/png"].includes(photo.type) || photo.size > MAX_UPLOAD_BYTES)) {
    return { ok: false, error: "Choose a JPG or PNG photo under 2 MB.", fields: { photo: "Choose a JPG or PNG photo under 2 MB" } };
  }

  const { vaccinated, price, is_rescue, ...rest } = form.data;
  const body = new FormData();
  for (const [key, value] of Object.entries(rest)) body.append(key, value);
  body.append("vaccinated", String(vaccinated === "yes"));
  body.append("price", rest.listing_type === "adoption" ? "0" : price);
  if (is_rescue && rest.listing_type === "adoption") body.append("is_rescue", "true");
  if (photo) body.append("photo", photo, photo.type === "image/png" ? "photo.png" : "photo.jpg");

  const result = await run(async () => {
    const pet = await api<Pet>("/pets", { method: "POST", body, auth: true });
    revalidatePath("/account", "layout");
    return { message: "Sent for checking", data: pet.id };
  });
  if (!result.ok) {
    // The age and vaccine rules depend on the kind of pet, so only the API knows them
    if (/weeks old/.test(result.error)) return { ...result, fields: { birth_date: result.error } };
    if (/vaccination/i.test(result.error)) return { ...result, fields: { vaccinated: result.error } };
  }
  return result;
}

export async function updatePet(id: string, adoption: boolean, input: unknown): Promise<Result> {
  const form = petUpdateSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  if (!adoption && !(Number(form.data.price) > 0)) {
    return { ok: false, error: "Check the marked fields and try again.", fields: { price: "Write the price in taka, like 15000" } };
  }
  return run(async () => {
    const { vaccinated, price, ...rest } = form.data;
    await api(`/pets/${id}`, { method: "PATCH", body: { ...rest, vaccinated: vaccinated === "yes", price: adoption ? 0 : Number(price) }, auth: true });
    updateTag("pets");
    revalidatePath("/account", "layout");
    return { message: "Changes saved", data: undefined };
  });
}

export async function withdrawPet(id: string) {
  return run(async () => {
    await api(`/pets/${id}`, { method: "DELETE", auth: true });
    updateTag("pets");
    revalidatePath("/account", "layout");
    return { message: "The listing is taken down", data: undefined };
  });
}
