import type { MetadataRoute } from "next";
import { getPets, getProducts, getVets } from "@/lib/catalog";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Made on request, so the build does not need a running API
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pets, products, vets] = await Promise.all([getPets().catch(() => []), getProducts().catch(() => []), getVets().catch(() => [])]);
  return [
    ...["", "/pets", "/shop", "/auctions", "/vets", "/help"].map((path) => ({ url: site + path })),
    ...pets.map((pet) => ({ url: `${site}/pets/${pet.id}`, lastModified: pet.updated_at })),
    ...products.map((product) => ({ url: `${site}/shop/${product.id}` })),
    ...vets.map((vet) => ({ url: `${site}/vets/${vet.id}` })),
  ];
}
