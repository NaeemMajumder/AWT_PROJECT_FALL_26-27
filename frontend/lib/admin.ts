import "server-only";
import { cache } from "react";
import { apiAsUser } from "@/lib/api";
import type { AdminSummary, User } from "@/types/api";

export const getSummary = cache(() => apiAsUser<AdminSummary>("/admin/summary"));

/** Orders, pets and auctions only hold a person's id. This gives the name and phone for it. */
export const getPeople = cache(async () => new Map((await apiAsUser<User[]>("/admin/users")).map((user) => [user.id, user])));

export function waitingFor(summary: AdminSummary) {
  return summary.pending_pet_listings + summary.pending_seller_applications + summary.pending_vet_applications + summary.auction_requests;
}
