"use server";

import { revalidatePath, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { productSchema, productUpdateSchema, sellerApplySchema, vetApplySchema, vetProfileSchema } from "@/lib/schemas";
import { invalid, run, type Result } from "@/lib/actions/result";

function badFile(file: File | null, types: string[]) {
  return !!file && (!types.includes(file.type) || file.size > MAX_UPLOAD_BYTES);
}

export async function createProduct(input: unknown, image: File | null): Promise<Result> {
  const form = productSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  if (badFile(image, ["image/jpeg", "image/png"])) return { ok: false, error: "Choose a JPG or PNG photo under 2 MB.", fields: { photo: "Choose a JPG or PNG photo under 2 MB" } };
  const body = new FormData();
  for (const [key, value] of Object.entries(form.data)) if (value) body.append(key, value);
  if (!form.data.stock) body.set("stock", "0");
  if (image) body.append("image", image, image.type === "image/png" ? "photo.png" : "photo.jpg");
  return run(async () => {
    await api("/products", { method: "POST", body, auth: true });
    updateTag("products");
    revalidatePath("/seller", "layout");
    return { message: "Your product is in the shop", data: undefined };
  });
}

export async function updateProduct(id: string, input: unknown): Promise<Result> {
  const form = productUpdateSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    await api(`/products/${id}`, { method: "PATCH", body: { ...form.data, price: Number(form.data.price), stock: Number(form.data.stock) }, auth: true });
    updateTag("products");
    revalidatePath("/seller", "layout");
    return { message: "Changes saved", data: undefined };
  });
}

export async function showProduct(id: string, active: boolean) {
  return run(async () => {
    await api(`/products/${id}`, { method: "PATCH", body: { is_active: active }, auth: true });
    updateTag("products");
    revalidatePath("/seller", "layout");
    return { message: active ? "The product is back in the shop" : "The product is hidden from the shop", data: undefined };
  });
}

export async function applyAsSeller(input: unknown, document: File | null): Promise<Result> {
  const form = sellerApplySchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  if (badFile(document, ["image/jpeg", "image/png", "application/pdf"])) {
    return { ok: false, error: "Choose a JPG, PNG or PDF under 2 MB.", fields: { photo: "Choose a JPG, PNG or PDF under 2 MB" } };
  }
  const body = new FormData();
  body.append("shop_name", form.data.shop_name);
  body.append("seller_type", form.data.seller_type);
  if (document) body.append("document", document, document.type === "application/pdf" ? "document.pdf" : document.type === "image/png" ? "document.png" : "document.jpg");
  return run(async () => {
    await api("/sellers/apply", { method: "POST", body, auth: true });
    revalidatePath("/", "layout");
    return { message: "Your application is sent", data: undefined };
  });
}

export async function applyAsVet(input: unknown): Promise<Result> {
  const form = vetApplySchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  const result = await run(async () => {
    await api("/vets/apply", { method: "POST", body: { ...form.data, fee: Number(form.data.fee) }, auth: true });
    revalidatePath("/", "layout");
    return { message: "Your application is sent", data: undefined };
  });
  if (!result.ok && /registration number/i.test(result.error)) return { ...result, fields: { registration_no: "Someone already uses this number. Check it again." } };
  return result;
}

export async function saveVetProfile(input: unknown): Promise<Result> {
  const form = vetProfileSchema.safeParse(input);
  if (!form.success) return invalid(form.error);
  return run(async () => {
    await api("/vets/me", { method: "PATCH", body: { ...form.data, fee: Number(form.data.fee), slot_minutes: Number(form.data.slot_minutes) }, auth: true });
    updateTag("vets");
    revalidatePath("/vet", "layout");
    return { message: "Saved. New bookings use these hours.", data: undefined };
  });
}
