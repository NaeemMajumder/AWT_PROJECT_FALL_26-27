import { count, listOf, matches } from "@/lib/facets";
import { search } from "@/lib/words";
import type { VetProfile } from "@/types/api";

export const VET_KEYS = ["q", "district", "mode", "fee", "rating", "sort"] as const;
export type VetFilters = Record<(typeof VET_KEYS)[number], string>;

export const VET_FEES = [
  { value: "300", label: "Up to ৳300" },
  { value: "500", label: "Up to ৳500" },
  { value: "800", label: "Up to ৳800" },
];

export const VET_SORTS = [
  { value: "", label: "Best rated" },
  { value: "fee", label: "Lowest fee" },
  { value: "place", label: "District, A to Z" },
];

export const vetWords = (vet: VetProfile) => `${vet.user?.name} ${vet.specialisation} ${vet.district} ${vet.upazila} vet`;

export type VetRatings = Record<string, number>;

function run(vets: VetProfile[], f: VetFilters, ratings: VetRatings, except: string[] = []) {
  const on = (key: string) => !except.includes(key);
  const districts = listOf(f.district);
  return search(vets, vetWords, f.q).filter((vet) => {
    if (on("district") && !matches(districts, vet.district)) return false;
    if (on("mode") && f.mode && !vet.modes.includes(f.mode as "online" | "chamber")) return false;
    if (on("fee") && f.fee && Number(vet.fee) > Number(f.fee)) return false;
    if (on("rating") && f.rating && (ratings[vet.id] ?? 0) < Number(f.rating)) return false;
    return true;
  });
}

export function filterVets(vets: VetProfile[], f: VetFilters, ratings: VetRatings) {
  const found = run(vets, f, ratings);
  if (f.sort === "fee") return found.sort((a, b) => Number(a.fee) - Number(b.fee));
  if (f.sort === "place") return found.sort((a, b) => a.district.localeCompare(b.district));
  return found.sort((a, b) => (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0));
}

export function vetFacets(vets: VetProfile[], f: VetFilters, ratings: VetRatings) {
  const byMode = run(vets, f, ratings, ["mode"]);
  const byFee = run(vets, f, ratings, ["fee"]);
  const byRating = run(vets, f, ratings, ["rating"]);
  return {
    district: count(run(vets, f, ratings, ["district"]), (vet) => vet.district, listOf(f.district)),
    mode: [
      { value: "online", label: "Video call", count: byMode.filter((vet) => vet.modes.includes("online")).length },
      { value: "chamber", label: "At the chamber", count: byMode.filter((vet) => vet.modes.includes("chamber")).length },
    ],
    fee: VET_FEES.map((fee) => ({ ...fee, count: byFee.filter((vet) => Number(vet.fee) <= Number(fee.value)).length })),
    rating: [4.5, 4].map((stars) => ({ value: String(stars), label: `${stars} and up`, count: byRating.filter((vet) => (ratings[vet.id] ?? 0) >= stars).length })),
  };
}

export type VetFacets = ReturnType<typeof vetFacets>;
