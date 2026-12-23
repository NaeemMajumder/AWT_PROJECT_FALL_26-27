"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { bookingSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";
import type { BookedSlot, Consultation } from "@/types/api";

export async function getBookedSlots(vetId: string, date: string) {
  return run(async () => {
    const slots = await api<BookedSlot[]>(`/consultations/slots/${vetId}?date=${encodeURIComponent(date)}`, { auth: true });
    return { message: "", data: slots };
  });
}

export async function bookVisit(input: unknown) {
  const form = bookingSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const result = await run(async () => {
    const visit = await api<Consultation>("/consultations", { method: "POST", body: form.data, auth: true });
    revalidatePath("/account", "layout");
    return { message: "Booking sent to the vet", data: visit.id };
  });
  if (!result.ok && result.status === 409) return { ...result, error: "That time is taken, or you have another visit then. Choose a different time." };
  return result;
}

export async function cancelVisit(id: string) {
  return run(async () => {
    await api(`/consultations/${id}/cancel`, { method: "PATCH", auth: true });
    revalidatePath("/account", "layout");
    return { message: "Booking cancelled", data: undefined };
  });
}

export async function changeVisit(id: string, step: "confirm" | "complete" | "vet-cancel") {
  const messages = { confirm: "Booking confirmed", complete: "Marked as completed", "vet-cancel": "Booking cancelled" };
  return run(async () => {
    await api(`/consultations/${id}/${step}`, { method: "PATCH", auth: true });
    revalidatePath("/vet", "layout");
    return { message: messages[step], data: undefined };
  });
}

export async function getCallLink(id: string) {
  return run(async () => {
    const call = await api<{ meeting_url: string }>(`/consultations/${id}/join`, { auth: true });
    return { message: "", data: call.meeting_url };
  });
}
