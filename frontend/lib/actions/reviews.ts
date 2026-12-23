"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { reviewSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";

export async function sendReview(input: unknown) {
  const form = reviewSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    await api("/reviews", { method: "POST", body: { ...form.data, comment: form.data.comment || undefined }, auth: true });
    updateTag("reviews");
    revalidatePath("/account", "layout");
    return { message: "Thank you, your review is up", data: undefined };
  });
}
