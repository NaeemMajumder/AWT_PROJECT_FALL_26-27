import "server-only";
import { cache } from "react";
import { api, orNull } from "@/lib/api";
import { PAGE_SIZE } from "@/lib/constants";
import type { Auction, Pet, Product, Reviews, Species, VetProfile } from "@/types/api";

// Public data. Kept for a few seconds so a busy page does not hit the API on every visit.
// Our own actions clear the matching tag, so a person sees their own change at once.

export const getSpecies = cache(() => api<Species[]>("/species", { revalidate: 300, tags: ["species"] }));
export const getPets = cache(() => api<Pet[]>("/pets", { revalidate: 20, tags: ["pets"] }));
export const getProducts = cache(() => api<Product[]>("/products", { revalidate: 20, tags: ["products"] }));
export const getVets = cache(() => api<VetProfile[]>("/vets", { revalidate: 60, tags: ["vets"] }));

/** Never kept: the highest bid and the end time change by the second */
export const getAuctions = cache(() => api<Auction[]>("/auctions"));
export const getAuction = cache((id: string) => orNull(api<Auction>(`/auctions/${encodeURIComponent(id)}`)));

export const getPet = cache((id: string) => orNull(api<Pet>(`/pets/${encodeURIComponent(id)}`)));
export const getProduct = cache((id: string) => orNull(api<Product>(`/products/${encodeURIComponent(id)}`)));
export const getVet = cache((id: string) => orNull(api<VetProfile>(`/vets/${encodeURIComponent(id)}`)));

const none: Reviews = { average_rating: 0, total: 0, reviews: [] };

export const getSellerReviews = cache((userId: string) =>
  api<Reviews>(`/reviews/seller/${userId}`, { revalidate: 60, tags: ["reviews"] }).catch(() => none),
);
export const getVetReviews = cache((vetId: string) =>
  api<Reviews>(`/reviews/vet/${vetId}`, { revalidate: 60, tags: ["reviews"] }).catch(() => none),
);

export type Query = Record<string, string | string[] | undefined>;

export function one(query: Query, key: string) {
  const value = query[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() || "";
}

/** The API sends the whole list, so the cutting into pages happens here */
export function paginate<T>(list: T[], pageText: string, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(1, Math.floor(Number(pageText)) || 1), pages);
  const start = (page - 1) * size;
  return { items: list.slice(start, start + size), page, pages, total: list.length, from: list.length ? start + 1 : 0, to: Math.min(start + size, list.length) };
}

/** Builds an address from the current filters plus a change. Empty values are left out. */
export function withQuery(path: string, query: Query, change: Record<string, string | number | null>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    const text = Array.isArray(value) ? value[0] : value;
    if (text) params.set(key, text);
  }
  for (const [key, value] of Object.entries(change)) {
    if (value === null || value === "" || (key === "page" && Number(value) === 1)) params.delete(key);
    else params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function includes(text: string | null | undefined, search: string) {
  return !!text && text.toLowerCase().includes(search.toLowerCase());
}
