import "server-only";
import { getPet } from "@/lib/catalog";
import type { Order, Pet, Sale } from "@/types/api";

/** Orders only hold the pet's id, so the pets are looked up here. A missing pet does not break the list. */
export async function petsOf(items: (Order | Sale)[]) {
  const ids = new Set(items.flatMap((item) => ("items" in item ? item.items.map((line) => line.pet_id) : [item.pet_id])).filter((id) => !!id) as string[]);
  const pets = await Promise.all([...ids].map((id) => getPet(id).catch(() => null)));
  return new Map(pets.filter((pet): pet is Pet => !!pet).map((pet) => [pet.id, pet]));
}
