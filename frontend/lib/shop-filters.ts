import { cleanNumber } from "@/lib/bangla";
import { count, listOf, matches } from "@/lib/facets";
import { search } from "@/lib/words";
import type { Product } from "@/types/api";

export const SHOP_KEYS = ["q", "category", "for", "min", "max", "rating", "stock", "sort"] as const;
export type ShopFilters = Record<(typeof SHOP_KEYS)[number], string>;

export const SHOP_PRICES = [
  { label: "Under ৳500", min: "", max: "500" },
  { label: "৳500 to ৳1,000", min: "500", max: "1000" },
  { label: "৳1,000 to ৳2,000", min: "1000", max: "2000" },
  { label: "Over ৳2,000", min: "2000", max: "" },
];

export const SHOP_SORTS = [
  { value: "", label: "Newest first" },
  { value: "rating", label: "Best rated seller" },
  { value: "low", label: "Price, low to high" },
  { value: "high", label: "Price, high to low" },
];

export const productWords = (product: Product) => `${product.name} ${product.category} ${product.for_species ?? ""} ${product.description ?? ""}`;

/** Average review of each seller, by seller id */
export type Ratings = Record<string, number>;

function run(products: Product[], f: ShopFilters, ratings: Ratings, except: string[] = []) {
  const on = (key: string) => !except.includes(key);
  const kinds = listOf(f.for);
  const min = Number(cleanNumber(f.min)) || 0;
  const max = Number(cleanNumber(f.max)) || 0;

  return search(products, productWords, f.q).filter((product) => {
    if (f.category && product.category.toLowerCase() !== f.category.toLowerCase()) return false;
    // Things for every pet stay in the list whichever pet is chosen
    if (on("for") && product.for_species && !matches(kinds, product.for_species)) return false;
    if (on("price") && min && Number(product.price) < min) return false;
    if (on("price") && max && Number(product.price) > max) return false;
    if (on("rating") && f.rating && (ratings[product.seller_id] ?? 0) < Number(f.rating)) return false;
    if (on("stock") && f.stock && product.stock === 0) return false;
    return true;
  });
}

export function filterProducts(products: Product[], filters: ShopFilters, ratings: Ratings) {
  const found = run(products, filters, ratings);
  if (filters.sort === "low") found.sort((a, b) => Number(a.price) - Number(b.price));
  if (filters.sort === "high") found.sort((a, b) => Number(b.price) - Number(a.price));
  if (filters.sort === "rating") found.sort((a, b) => (ratings[b.seller_id] ?? 0) - (ratings[a.seller_id] ?? 0));
  // Things people can not buy go last
  return found.sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));
}

export function shopFacets(products: Product[], filters: ShopFilters, ratings: Ratings) {
  const byRating = run(products, filters, ratings, ["rating"]);
  return {
    for: count(run(products, filters, ratings, ["for"]), (product) => product.for_species, listOf(filters.for)),
    prices: SHOP_PRICES.map((range) => run(products, { ...filters, min: range.min, max: range.max }, ratings).length),
    rating: [4.5, 4, 3].map((stars) => ({ value: String(stars), label: `${stars} and up`, count: byRating.filter((product) => (ratings[product.seller_id] ?? 0) >= stars).length })),
    stock: run(products, filters, ratings, ["stock"]).filter((product) => product.stock > 0).length,
  };
}

export type ShopFacets = ReturnType<typeof shopFacets>;
