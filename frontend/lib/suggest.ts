import "server-only";
import { getAuctions, getPets, getProducts, getVets } from "@/lib/catalog";
import { categoryLabel } from "@/lib/constants";
import { age, many, photo, plural, taka } from "@/lib/format";
import { petWords } from "@/lib/pet-filters";
import { productWords } from "@/lib/shop-filters";
import { vetWords } from "@/lib/vet-filters";
import { hasWords, search, wordsOf } from "@/lib/words";

export interface Suggestion {
  /** A shortcut opens a filtered list, an item opens one page */
  type: "shortcut" | "pet" | "auction" | "product" | "vet";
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
  if (q.trim().length < 2) return [];
  const [pets, products, vets, auctions] = await Promise.all([getPets(), getProducts(), getVets(), getAuctions()]);

  const words = wordsOf(q);
  // Shortcuts only join in when each word starts one of theirs, so "at" does not offer cats
  const fits = (keys: string) => words.every((word) => keys.toLowerCase().split(/\s+/).some((key) => key.startsWith(word)));
  const shortcuts: (Suggestion & { count: number })[] = [];
  const add = (text: string, keys: string, count: number, noun: string, href: string) => {
    if (count > 0 && fits(`${text} ${keys}`)) shortcuts.push({ type: "shortcut", text, note: plural(count, noun), href, count });
  };

  for (const kind of new Set(pets.map((pet) => pet.species?.name).filter((name) => !!name) as string[])) {
    const word = many(kind).replace(/^./, (letter) => letter.toUpperCase());
    const param = kind.toLowerCase();
    const same = pets.filter((pet) => pet.species?.name === kind);
    add(`${word} for sale`, "buy", same.filter((pet) => pet.listing_type === "sale").length, "pet", `/pets?for=buy&species=${param}`);
    add(`${word} to adopt`, "free", same.filter((pet) => pet.listing_type === "adoption").length, "pet", `/pets?for=adopt&species=${param}`);
    const things = products.filter((product) => product.for_species?.toLowerCase() === param);
    add(`Food and supplies for ${many(kind)}`, "shop", things.length, "product", `/shop?for=${param}`);
    for (const category of new Set(things.map((product) => product.category))) {
      add(`${categoryLabel(category)} for ${many(kind)}`, "", things.filter((product) => product.category === category).length, "product", `/shop?category=${encodeURIComponent(category)}&for=${param}`);
    }
  }
  for (const breed of new Set(pets.map((pet) => pet.breed))) {
    add(breed, "", pets.filter((pet) => pet.breed === breed).length, "pet", `/pets?breed=${encodeURIComponent(breed.toLowerCase())}`);
  }
  for (const district of new Set([...pets.map((pet) => pet.district), ...vets.map((vet) => vet.district)])) {
    const param = encodeURIComponent(district.toLowerCase());
    add(`Pets in ${district}`, "", pets.filter((pet) => pet.district === district).length, "pet", `/pets?district=${param}`);
    add(`Vets in ${district}`, "doctor", vets.filter((vet) => vet.district === district).length, "vet", `/vets?district=${param}`);
  }
  for (const category of new Set(products.map((product) => product.category))) {
    add(categoryLabel(category), category, products.filter((product) => product.category === category).length, "product", `/shop?category=${encodeURIComponent(category)}`);
  }
  add("All vets", "doctor", vets.length, "vet", "/vets");

  const foundPets: Suggestion[] = search(pets, petWords, q).map((pet) => ({
      type: "pet",
      text: pet.title,
      note: `${pet.listing_type === "adoption" ? "Free to adopt" : taka(pet.price)}, ${age(pet.birth_date)}, ${pet.district}`,
      href: `/pets/${pet.id}`,
      image: photo(pet.photo_path),
      kind: pet.species?.name,
    }));
  const foundAuctions: Suggestion[] = search(auctions, (auction) => `${petWords(auction.pet)} auction`, q).map((auction) => ({
    type: "auction",
    text: auction.pet.title,
    note: auction.current_highest_bid ? `Auction, highest bid ${taka(auction.current_highest_bid)}` : `Auction, starts at ${taka(auction.start_price)}`,
    href: `/auctions/${auction.id}`,
    image: photo(auction.pet.photo_path),
    kind: auction.pet.species?.name,
  }));
  const foundProducts: Suggestion[] = search(products, (product) => `${product.name} ${product.category} ${product.for_species ?? ""}`, q).map((product) => ({ type: "product", text: product.name, note: taka(product.price), href: `/shop/${product.id}`, image: photo(product.image_path), kind: product.category }));
  const foundVets: Suggestion[] = search(vets, vetWords, q).map((vet) => ({ type: "vet", text: vet.user?.name ?? "Vet", note: `${vet.specialisation}, ${vet.district}`, href: `/vets/${vet.id}` }));

  const top = shortcuts.sort((a, b) => b.count - a.count).slice(0, 3);
  const items = [foundPets, foundAuctions, foundProducts, foundVets].filter((list) => list.length);
  const share = Math.max(1, Math.floor((8 - top.length) / Math.max(items.length, 1)));
  return [...top.map(({ type, text, note, href }) => ({ type, text, note, href })), ...items.flatMap((list) => list.slice(0, share))].slice(0, 8);
}

/** Everything that matches, for the results page. `close` means only similar words were found. */
export async function searchAll(q: string) {
  const [pets, products, vets, auctions] = await Promise.all([getPets(), getProducts(), getVets(), getAuctions()]);
  const look = (loose: boolean) => ({
    pets: pets.filter((pet) => hasWords(petWords(pet), q, loose)),
    products: products.filter((product) => hasWords(productWords(product), q, loose)),
    vets: vets.filter((vet) => hasWords(vetWords(vet), q, loose)),
    auctions: auctions.filter((auction) => hasWords(`${petWords(auction.pet)} auction`, q, loose)),
    close: loose,
  });
  const found = look(false);
  return found.pets.length + found.products.length + found.vets.length + found.auctions.length ? found : look(true);
}
