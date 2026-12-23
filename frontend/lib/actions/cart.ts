"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run } from "@/lib/actions/result";
import type { Cart, Order, PaymentMethod } from "@/types/api";
import { phoneSchema } from "@/lib/schemas";
import { invalid } from "@/lib/actions/result";

export async function addToCart(productId: string, quantity: number) {
  return run(async () => {
    await api<Cart>("/cart/items", { method: "POST", body: { product_id: productId, quantity }, auth: true });
    revalidatePath("/", "layout");
    return { message: "Added to your cart", data: undefined };
  });
}

export async function changeQuantity(itemId: string, quantity: number) {
  return run(async () => {
    await api<Cart>(`/cart/items/${itemId}`, { method: "PATCH", body: { quantity }, auth: true });
    revalidatePath("/", "layout");
    return { message: "Cart updated", data: undefined };
  });
}

export async function removeFromCart(itemId: string) {
  return run(async () => {
    await api<Cart>(`/cart/items/${itemId}`, { method: "DELETE", auth: true });
    revalidatePath("/", "layout");
    return { message: "Removed from your cart", data: undefined };
  });
}

/** The API has no address field, so the phone number is what we use to reach the buyer */
export async function checkout(input: { phone: string; method: PaymentMethod; savedPhone: string | null }) {
  const form = phoneSchema.safeParse({ phone: input.phone });
  if (!form.success) return invalid(form.error);
  return run(async () => {
    if (form.data.phone !== input.savedPhone) {
      await api("/users/me", { method: "PATCH", body: { phone: form.data.phone }, auth: true });
    }
    const method = input.method === "cash_on_delivery" ? "cash_on_delivery" : "online_simulated";
    const order = await api<Order>("/orders/checkout", { method: "POST", body: { payment_method: method }, auth: true });
    revalidatePath("/", "layout");
    return { message: "Order placed", data: order.id };
  });
}
