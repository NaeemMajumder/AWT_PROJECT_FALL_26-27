"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { run } from "@/lib/actions/result";
import type { PaymentMethod } from "@/types/api";

export async function payOrder(orderId: string, method: PaymentMethod) {
  return run(async () => {
    await api(`/payments/${orderId}/pay`, { method: "POST", body: { method }, auth: true });
    updateTag("pets");
    revalidatePath("/account", "layout");
    return { message: method === "cash_on_delivery" ? "Thank you. The order is marked as paid." : "Payment received", data: undefined };
  });
}

export async function cancelOrder(orderId: string) {
  return run(async () => {
    await api(`/orders/${orderId}/cancel`, { method: "PATCH", auth: true });
    updateTag("products");
    revalidatePath("/account", "layout");
    return { message: "Order cancelled", data: undefined };
  });
}
