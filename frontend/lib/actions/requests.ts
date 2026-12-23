"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { requestSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";
import type { PetRequest } from "@/types/api";

export async function sendRequest(input: unknown) {
  const form = requestSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    const request = await api<PetRequest>("/pet-requests", { method: "POST", body: form.data, auth: true });
    revalidatePath("/account", "layout");
    revalidatePath(`/pets/${form.data.pet_id}`);
    return { message: "Your request was sent", data: request.id };
  });
}

export async function cancelRequest(id: string) {
  return run(async () => {
    await api(`/pet-requests/${id}/cancel`, { method: "PATCH", auth: true });
    revalidatePath("/account", "layout");
    return { message: "Request cancelled", data: undefined };
  });
}

export async function acceptRequest(id: string) {
  return run(async () => {
    const answer = await api<{ order_id: string | null }>(`/pet-requests/${id}/accept`, { method: "PATCH", auth: true });
    updateTag("pets");
    revalidatePath("/account", "layout");
    return {
      message: answer.order_id ? "Accepted. The buyer has 24 hours to pay." : "Accepted. You can now see their phone number.",
      data: undefined,
    };
  });
}

export async function rejectRequest(id: string) {
  return run(async () => {
    await api(`/pet-requests/${id}/reject`, { method: "PATCH", auth: true });
    revalidatePath("/account", "layout");
    return { message: "Request declined", data: undefined };
  });
}
