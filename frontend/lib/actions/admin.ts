"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { speciesSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";

// The API checks the admin role on every one of these

const refresh = () => revalidatePath("/admin", "layout");

export async function reviewPet(id: string, yes: boolean) {
  return run(async () => {
    await api(`/pets/${id}/review`, { method: "PATCH", body: { status: yes ? "available" : "rejected" }, auth: true });
    updateTag("pets");
    refresh();
    return { message: yes ? "The pet is live now" : "The listing is not approved", data: undefined };
  });
}

export async function reviewPerson(kind: "sellers" | "vets", id: string, yes: boolean, reason = "") {
  const why = reason.trim();
  if (!yes && why.length < 5) return { ok: false as const, error: "Write the reason, so the person can fix it." };
  return run(async () => {
    await api(`/admin/${kind}/${id}/review`, { method: "PATCH", body: yes ? { status: "approved" } : { status: "rejected", reason: why.slice(0, 300) }, auth: true });
    updateTag("vets");
    refresh();
    return { message: yes ? "Approved. We told them." : "Not approved. They got your reason.", data: undefined };
  });
}

/** Without a start the auction begins now. The start is a Dhaka time like 2026-12-24T18:00. */
export async function reviewAuction(id: string, yes: boolean, start = "") {
  if (start && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start)) return { ok: false as const, error: "Choose the day and the time." };
  return run(async () => {
    await api(`/auctions/${id}/review`, {
      method: "PATCH",
      body: { decision: yes ? "approved" : "rejected", ...(yes && start ? { start_time: `${start}:00+06:00` } : {}) },
      auth: true,
    });
    updateTag("pets");
    refresh();
    revalidatePath("/auctions");
    return { message: !yes ? "The auction is not approved" : start ? "Approved. It starts at the time you chose." : "Approved. It goes live in a few seconds.", data: undefined };
  });
}

export async function changeOrder(id: string, status: "completed" | "cancelled") {
  return run(async () => {
    await api(`/admin/orders/${id}/status`, { method: "PATCH", body: { status }, auth: true });
    updateTag("products");
    refresh();
    return { message: status === "completed" ? "The order is completed" : "The order is cancelled and the stock is back", data: undefined };
  });
}

export async function switchUser(id: string, on: boolean) {
  return run(async () => {
    await api(`/admin/users/${id}/${on ? "activate" : "deactivate"}`, { method: "PATCH", auth: true });
    refresh();
    return { message: on ? "The account works again" : "The account is blocked", data: undefined };
  });
}

export async function saveSpecies(id: string | null, input: unknown) {
  const form = speciesSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const { name, min_age_weeks, ...rest } = form.data;
  const result = await run(async () => {
    // The name is fixed after the first save, because old listings use it
    await api(id ? `/species/${id}` : "/species", { method: id ? "PATCH" : "POST", body: { ...rest, min_age_weeks: Number(min_age_weeks), ...(id ? {} : { name }) }, auth: true });
    updateTag("species");
    refresh();
    return { message: id ? "Rules saved" : `${name} is added`, data: undefined };
  });
  if (!result.ok && result.status === 409) return { ...result, fields: { name: result.error } };
  return result;
}
