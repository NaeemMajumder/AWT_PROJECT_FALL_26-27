import { ageInWeeks } from "@/lib/format";
import { cleanNumber } from "@/lib/bangla";
import type { Pet } from "@/types/api";

export interface PetFilters {
  q: string;
  for: string;
  species: string;
  district: string;
  max: string;
  age: string;
  vaccinated: string;
  sort: string;
}

export const AGES = [
  { value: "young", label: "Under 6 months" },
  { value: "junior", label: "6 months to 2 years" },
  { value: "adult", label: "Over 2 years" },
];

export const PET_SORTS = [
  { value: "", label: "Newest first" },
  { value: "low", label: "Price, low to high" },
  { value: "high", label: "Price, high to low" },
  { value: "youngest", label: "Youngest first" },
];

export function filterPets(pets: Pet[], filters: PetFilters) {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const max = Number(cleanNumber(filters.max));

  const found = pets.filter((pet) => {
    if (filters.for === "buy" && pet.listing_type !== "sale") return false;
    if (filters.for === "adopt" && pet.listing_type !== "adoption") return false;
    if (filters.for === "rescue" && !pet.is_rescue) return false;
    if (filters.species && pet.species?.name.toLowerCase() !== filters.species.toLowerCase()) return false;
    if (filters.district && pet.district.toLowerCase() !== filters.district.toLowerCase()) return false;
    if (max > 0 && Number(pet.price) > max) return false;
    if (filters.vaccinated && !pet.vaccinated) return false;
    if (filters.age) {
      const weeks = ageInWeeks(pet.birth_date);
      if (filters.age === "young" && weeks >= 26) return false;
      if (filters.age === "junior" && (weeks < 26 || weeks >= 104)) return false;
      if (filters.age === "adult" && weeks < 104) return false;
    }
    const text = `${pet.title} ${pet.breed} ${pet.species?.name} ${pet.district} ${pet.area}`.toLowerCase();
    return words.every((word) => text.includes(word) || (word.endsWith("s") && text.includes(word.slice(0, -1))));
  });

  // The API already sends the newest first
  if (filters.sort === "low") found.sort((a, b) => Number(a.price) - Number(b.price));
  if (filters.sort === "high") found.sort((a, b) => Number(b.price) - Number(a.price));
  if (filters.sort === "youngest") found.sort((a, b) => b.birth_date.localeCompare(a.birth_date));
  return found;
}
