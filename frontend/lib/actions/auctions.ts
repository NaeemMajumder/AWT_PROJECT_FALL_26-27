"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { auctionSchema, bidSchema } from "@/lib/schemas";
import { invalid, run } from "@/lib/actions/result";
import { taka } from "@/lib/format";

export async function placeBid(auctionId: string, raise: boolean, input: unknown) {
  const form = bidSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const result = await run(async () => {
    await api(`/auctions/${auctionId}/bids${raise ? "/me" : ""}`, {
      method: raise ? "PATCH" : "POST",
      body: { amount: Number(form.data.amount) },
      auth: true,
    });
    return { message: `Your bid of ${taka(form.data.amount)} is the highest now`, data: undefined };
  });
  // Someone else may have been faster, so the page needs the new numbers either way
  revalidatePath(`/auctions/${auctionId}`);
  revalidatePath("/account/bids");
  if (!result.ok && result.status === 409) return { ...result, error: result.error.replace(/BDT (\d+)/, (_, amount) => taka(amount)) };
  return result;
}

export async function requestAuction(input: unknown) {
  const form = auctionSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    await api("/auctions", {
      method: "POST",
      body: { pet_id: form.data.pet_id, start_price: Number(form.data.start_price), duration_hours: Number(form.data.duration_hours) },
      auth: true,
    });
    revalidatePath("/seller", "layout");
    return { message: "Sent to the admin. It goes live after approval.", data: undefined };
  });
}

export async function answerPriceDrop(auctionId: string, decision: "accept" | "withdraw") {
  return run(async () => {
    await api(`/auctions/${auctionId}/price-drop`, { method: "PATCH", body: { decision }, auth: true });
    revalidatePath("/seller", "layout");
    revalidatePath("/auctions");
    return { message: decision === "accept" ? "The auction runs again at the lower price" : "The auction is closed and the pet is for sale again", data: undefined };
  });
}
