import { cleanNumber } from "@/lib/bangla";
import { count, listOf, matches } from "@/lib/facets";
import { ageInWeeks } from "@/lib/format";
import { search } from "@/lib/words";
import type { Pet } from "@/types/api";

export const PET_KEYS = ["q", "for", "species", "breed", "district", "min", "max", "age", "gender", "vaccinated", "rescued", "sort"] as const;
export type PetFilters = Record<(typeof PET_KEYS)[number], string>;

export const AGES: Record<string, string> = {
  young: "Under 6 months",
  junior: "6 months to 2 years",
  adult: "Over 2 years",
};

export const GENDERS: Record<string, string> = { male: "Male", female: "Female", unknown: "Not known" };

export const PET_PRICES = [
  { label: "Under ৳5,000", min: "", max: "5000" },
  { label: "৳5,000 to ৳20,000", min: "5000", max: "20000" },
  { label: "৳20,000 to ৳50,000", min: "20000", max: "50000" },
  { label: "Over ৳50,000", min: "50000", max: "" },
];

export const PET_SORTS = [
  { value: "", label: "Newest first" },
  { value: "low", label: "Price, low to high" },
  { value: "high", label: "Price, high to low" },
  { value: "youngest", label: "Youngest first" },
];

export const petWords = (pet: Pet) => `${pet.title} ${pet.breed} ${pet.species?.name} ${pet.district} ${pet.area} ${pet.listing_type === "adoption" ? "adopt" : "buy sale"}`;

function ageGroup(pet: Pet) {
  const weeks = ageInWeeks(pet.birth_date);
  return weeks < 26 ? "young" : weeks < 104 ? "junior" : "adult";
}

/** Runs every filter except the ones named, so each filter can show what its own answers would give */
function run(pets: Pet[], f: PetFilters, except: string[] = []) {
  const on = (key: string) => !except.includes(key);
  const species = listOf(f.species);
  const breeds = listOf(f.breed);
  const districts = listOf(f.district);
  const ages = listOf(f.age);
  const genders = listOf(f.gender);
  const min = Number(cleanNumber(f.min)) || 0;
  const max = Number(cleanNumber(f.max)) || 0;

  return search(pets, petWords, f.q).filter((pet) => {
    if (f.for === "buy" && pet.listing_type !== "sale") return false;
    if (f.for === "adopt" && pet.listing_type !== "adoption") return false;
    if (f.for === "rescue" && !pet.is_rescue) return false;
    if (on("species") && !matches(species, pet.species?.name)) return false;
    if (on("breed") && !matches(breeds, pet.breed)) return false;
    if (on("district") && !matches(districts, pet.district)) return false;
    if (on("price") && min && Number(pet.price) < min) return false;
    if (on("price") && max && Number(pet.price) > max) return false;
    if (on("age") && !matches(ages, ageGroup(pet))) return false;
    if (on("gender") && !matches(genders, pet.gender)) return false;
    if (on("vaccinated") && f.vaccinated && !pet.vaccinated) return false;
    if (on("rescued") && f.rescued && !pet.is_rescue) return false;
    return true;
  });
}

export function filterPets(pets: Pet[], filters: PetFilters) {
  // The API already sends the newest first
  const found = run(pets, filters);
  if (filters.sort === "low") found.sort((a, b) => Number(a.price) - Number(b.price));
  if (filters.sort === "high") found.sort((a, b) => Number(b.price) - Number(a.price));
  if (filters.sort === "youngest") found.sort((a, b) => b.birth_date.localeCompare(a.birth_date));
  return found;
}

export function petFacets(pets: Pet[], filters: PetFilters) {
  return {
    // Changing the kind makes the chosen breed meaningless, so breeds do not limit kinds
    species: count(run(pets, filters, ["species", "breed"]), (pet) => pet.species?.name, listOf(filters.species)),
    breed: count(run(pets, filters, ["breed"]), (pet) => pet.breed, listOf(filters.breed)),
    district: count(run(pets, filters, ["district"]), (pet) => pet.district, listOf(filters.district)),
    age: inOrder(Object.keys(AGES), count(run(pets, filters, ["age"]), ageGroup, listOf(filters.age), (value) => AGES[value.toLowerCase()] ?? value)),
    gender: inOrder(Object.keys(GENDERS), count(run(pets, filters, ["gender"]), (pet) => pet.gender, listOf(filters.gender), (value) => GENDERS[value.toLowerCase()] ?? value)),
    vaccinated: run(pets, filters, ["vaccinated"]).filter((pet) => pet.vaccinated).length,
    rescued: run(pets, filters, ["rescued"]).filter((pet) => pet.is_rescue).length,
    prices: PET_PRICES.map((range) => run(pets, { ...filters, min: range.min, max: range.max }).length),
  };
}

function inOrder<T extends { value: string }>(order: string[], options: T[]) {
  return options.sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value));
}

export type PetFacets = ReturnType<typeof petFacets>;
