import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { api, apiAsUser, ApiError, getToken } from "@/lib/api";
import type { Cart, Notification, SellerProfile, User, VetProfile } from "@/types/api";

/** The logged in user, or null. One API call per page, however many components ask. */
export const getUser = cache(async (): Promise<User | null> => {
  if (!(await getToken())) return null;
  try {
    const user = await api<User>("/users/me", { auth: true });
    return user.is_active ? user : null;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404 || error.status === 503)) return null;
    throw error;
  }
});

export async function requireUser(): Promise<User> {
  const user = await apiAsUser<User>("/users/me");
  if (!user.is_active) redirect("/session-ended?reason=blocked");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}

/** The API answers 404 when the person never applied */
export const getSellerProfile = cache(async (): Promise<SellerProfile | null> => {
  if (!(await getToken())) return null;
  return api<SellerProfile>("/sellers/me", { auth: true }).catch(missing);
});

export const getVetProfile = cache(async (): Promise<VetProfile | null> => {
  if (!(await getToken())) return null;
  return api<VetProfile>("/vets/me", { auth: true }).catch(missing);
});

export async function requireSeller(): Promise<SellerProfile> {
  await requireUser();
  const profile = await getSellerProfile();
  if (profile?.status !== "approved") redirect("/apply/seller");
  return profile;
}

export async function requireVet(): Promise<VetProfile> {
  await requireUser();
  const profile = await getVetProfile();
  if (profile?.status !== "approved") redirect("/apply/vet");
  return profile;
}

export const getCartCount = cache(async () => {
  if (!(await getToken())) return 0;
  const cart = await api<Cart>("/cart", { auth: true }).catch(() => null);
  return cart ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
});

export const getUnreadCount = cache(async () => {
  if (!(await getToken())) return 0;
  const list = await api<Notification[]>("/notifications/my?unread_only=true", { auth: true }).catch(() => []);
  return list.length;
});

function missing(error: unknown) {
  if (error instanceof ApiError && (error.status === 404 || error.status === 401 || error.status === 503)) return null;
  throw error;
}
