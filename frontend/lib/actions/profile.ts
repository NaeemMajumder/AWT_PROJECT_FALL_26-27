"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { passwordSchema, profileSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";
import type { Notification } from "@/types/api";

export async function saveProfile(input: unknown) {
  const form = profileSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    await api("/users/me", { method: "PATCH", body: { name: form.data.name, phone: form.data.phone || undefined }, auth: true });
    revalidatePath("/", "layout");
    return { message: "Saved", data: undefined };
  });
}

export async function changePassword(input: unknown) {
  const form = passwordSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const { old_password, new_password } = form.data;
  const result = await run(async () => {
    await api("/users/me/password", { method: "PATCH", body: { old_password, new_password }, auth: true });
    return { message: "Password changed", data: undefined };
  });
  if (!result.ok && result.status === 400) return { ...result, fields: { old_password: "This is not your current password" } };
  return result;
}

export async function readNotification(id: string) {
  return run(async () => {
    await api(`/notifications/${id}/read`, { method: "PATCH", auth: true });
    revalidatePath("/", "layout");
    return { message: "Marked as read", data: undefined };
  });
}

export async function readAllNotifications() {
  return run(async () => {
    const list = await api<Notification[]>("/notifications/my?unread_only=true", { auth: true });
    await Promise.all(list.map((item) => api(`/notifications/${item.id}/read`, { method: "PATCH", auth: true })));
    revalidatePath("/", "layout");
    return { message: "All marked as read", data: undefined };
  });
}
