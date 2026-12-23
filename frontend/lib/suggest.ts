import "server-only";
import { getAuctions, getPets, getProducts, getVets } from "@/lib/catalog";
import { hasWords } from "@/lib/facets";
import { categoryLabel } from "@/lib/constants";
import { age, many, photo, plural, taka } from "@/lib/format";

export interface Suggestion {
  /** A shortcut opens a filtered list, an item opens one page */
  type: "shortcut" | "pet" | "product" | "vet";
  text: string;
  note: string;
  href: string;
  image?: string | null;
  kind?: string | null;
}

/**
 * What people see while they type. Never more than 8, because long lists make choosing harder.
 * First the shortcuts that match the words, then real pets, products and vets.
 */
export async function suggest(q: string): Promise<Suggestion[]> {
  const search = q.trim().toLowerCase();
  const [pets, products, vets] = await Promise.all([getPets(), getProducts(), getVets()]);
  if (search.length < 2) return [];

  const starts = (text: string) => text.toLowerCase().split(/\s+/).some((word) => word.startsWith(search)) || text.toLowerCase().startsWith(search);
  const shortcuts: (Suggestion & { count: number })[] = [];
  const add = (text: string, count: number, noun: string, href: string) => {
    if (count > 0) shortcuts.push({ type: "shortcut", text, note: plural(count, noun), href, count });
  };

  const kinds = new Set(pets.map((pet) => pet.species?.name).filter((name) => !!name) as string[]);
  for (const kind of kinds) {
    if (!starts(many(kind)) && !starts(kind)) continue;
    const word = many(kind).replace(/^./, (letter) => letter.toUpperCase());
    const param = kind.toLowerCase();
    add(`${word} for sale`, pets.filter((pet) => pet.species?.name === kind && pet.listing_type === "sale").length, "pet", `/pets?for=buy&species=${param}`);
    add(`${word} to adopt`, pets.filter((pet) => pet.species?.name === kind && pet.listing_type === "adoption").length, "pet", `/pets?for=adopt&species=${param}`);
    add(`Food and supplies for ${many(kind)}`, products.filter((product) => product.for_species?.toLowerCase() === param).length, "product", `/shop?for=${param}`);
  }
  for (const breed of new Set(pets.map((pet) => pet.breed))) {
    if (starts(breed)) add(breed, pets.filter((pet) => pet.breed === breed).length, "pet", `/pets?breed=${encodeURIComponent(breed.toLowerCase())}`);
  }
  for (const district of new Set([...pets.map((pet) => pet.district), ...vets.map((vet) => vet.district)])) {
    if (!starts(district)) continue;
    const param = encodeURIComponent(district.toLowerCase());
    add(`Pets in ${district}`, pets.filter((pet) => pet.district === district).length, "pet", `/pets?district=${param}`);
    add(`Vets in ${district}`, vets.filter((vet) => vet.district === district).length, "vet", `/vets?district=${param}`);
  }
  for (const category of new Set(products.map((product) => product.category))) {
    if (starts(categoryLabel(category)) || starts(category)) add(categoryLabel(category), products.filter((product) => product.category === category).length, "product", `/shop?category=${encodeURIComponent(category)}`);
  }

  const foundPets: Suggestion[] = pets
    .filter((pet) => hasWords(`${pet.title} ${pet.breed} ${pet.species?.name}`, search))
    .map((pet) => ({
      type: "pet",
      text: pet.title,
      note: `${pet.listing_type === "adoption" ? "Free to adopt" : taka(pet.price)}, ${age(pet.birth_date)}, ${pet.district}`,
      href: `/pets/${pet.id}`,
      image: photo(pet.photo_path),
      kind: pet.species?.name,
    }));
  const foundProducts: Suggestion[] = products
    .filter((product) => hasWords(`${product.name} ${product.category}`, search))
    .map((product) => ({ type: "product", text: product.name, note: taka(product.price), href: `/shop/${product.id}`, image: photo(product.image_path), kind: product.category }));
  const foundVets: Suggestion[] = vets
    .filter((vet) => hasWords(`${vet.user?.name} ${vet.specialisation}`, search))
    .map((vet) => ({ type: "vet", text: vet.user?.name ?? "Vet", note: `${vet.specialisation}, ${vet.district}`, href: `/vets/${vet.id}` }));

  const top = shortcuts.sort((a, b) => b.count - a.count).slice(0, 3);
  const rest = 8 - top.length;
  const share = Math.max(1, Math.floor(rest / [foundPets, foundProducts, foundVets].filter((list) => list.length).length || rest));
  return [...top.map(({ type, text, note, href }) => ({ type, text, note, href })), ...foundPets.slice(0, share), ...foundProducts.slice(0, share), ...foundVets.slice(0, Math.min(share, 2))].slice(0, 8);
}

/** Everything that matches, for the results page */
export async function searchAll(q: string) {
  const [pets, products, vets, auctions] = await Promise.all([getPets(), getProducts(), getVets(), getAuctions()]);
  return {
    pets: pets.filter((pet) => hasWords(`${pet.title} ${pet.breed} ${pet.species?.name} ${pet.district} ${pet.area}`, q)),
    products: products.filter((product) => hasWords(`${product.name} ${product.category} ${product.for_species ?? ""} ${product.description ?? ""}`, q)),
    vets: vets.filter((vet) => hasWords(`${vet.user?.name} ${vet.specialisation} ${vet.district} ${vet.upazila}`, q)),
    auctions: auctions.filter((auction) => hasWords(`${auction.pet.title} ${auction.pet.breed} ${auction.pet.district}`, q)),
  };
}
