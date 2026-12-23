import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { AuctionCard } from "@/components/cards/auction-card";
import { PetCard } from "@/components/cards/pet-card";
import { ProductCard } from "@/components/cards/product-card";
import { VetRow } from "@/components/cards/vet-row";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { getVetReviews, one } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { searchAll } from "@/lib/suggest";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = one(await searchParams, "q");
  return { title: q ? `Search: ${q}` : "Search", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const q = one(await searchParams, "q").slice(0, 60);
  const { pets, products, vets, auctions, close } = await searchAll(q);
  const vetReviews = await Promise.all(vets.slice(0, 3).map((vet) => getVetReviews(vet.id)));
  const total = pets.length + products.length + vets.length + auctions.length;
  const word = encodeURIComponent(q);

  if (!q || !total) {
    return (
      <div className="shell pt-6">
        <h1 className="page-title mb-6">{q ? `Nothing found for “${q}”` : "Search"}</h1>
        <Empty
          icon={SearchX}
          title={q ? "Try another word" : "What are you looking for?"}
          action={
            <>
              <ButtonLink href="/pets">See all pets</ButtonLink>
              <ButtonLink href="/shop" look="outline">
                Food and supplies
              </ButtonLink>
              <ButtonLink href="/vets" look="outline">
                Vets
              </ButtonLink>
            </>
          }
        >
          Use one or two short words, like a breed, a district or “cat food”. Check the spelling too.
        </Empty>
      </div>
    );
  }

  const jump = [
    { id: "pets", label: "Pets", count: pets.length },
    { id: "products", label: "Food and supplies", count: products.length },
    { id: "auctions", label: "Auctions", count: auctions.length },
    { id: "vets", label: "Vets", count: vets.length },
  ].filter((part) => part.count > 0);

  return (
    <div className="shell pt-6">
      <h1 className="page-title">
        {plural(total, "result")} for “{q}”
      </h1>
      {close && <p className="mt-1.5">Nothing is written exactly like that. These come close.</p>}
      {jump.length > 1 && (
        <nav aria-label="Kinds of results" className="mt-4 flex flex-wrap gap-2">
          {jump.map((part) => (
            <a key={part.id} href={`#${part.id}`} className="flex min-h-10 items-center gap-2 rounded-full border border-[#b9c3d3] px-4 font-semibold text-ink hover:border-navy hover:bg-navy-soft">
              {part.label} <span className="font-normal text-muted">{part.count}</span>
            </a>
          ))}
        </nav>
      )}

      {pets.length > 0 && (
        <Part id="pets" title="Pets" href={`/pets?q=${word}`} link={pets.length > 8 ? `See all ${pets.length} pets` : "Filter these pets"}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
            {pets.slice(0, 8).map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        </Part>
      )}
      {products.length > 0 && (
        <Part id="products" title="Food and supplies" href={`/shop?q=${word}`} link={products.length > 8 ? `See all ${products.length} products` : "Filter these products"}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Part>
      )}
      {auctions.length > 0 && (
        <Part id="auctions" title="Auctions" href="/auctions" link="See all auctions">
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {auctions.slice(0, 3).map((auction) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        </Part>
      )}
      {vets.length > 0 && (
        <Part id="vets" title="Vets" href={`/vets?q=${word}`} link={vets.length > 3 ? `See all ${vets.length} vets` : "Filter these vets"}>
          <div className="divide-y divide-line border-y border-line">
            {vets.slice(0, 3).map((vet, index) => (
              <VetRow key={vet.id} vet={vet} reviews={vetReviews[index]} />
            ))}
          </div>
        </Part>
      )}
    </div>
  );
}

function Part({ id, title, href, link, children }: { id: string; title: string; href: string; link: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 className="section-title">{title}</h2>
        <Link href={href} className="text-link py-1">
          {link}
        </Link>
      </div>
      {children}
    </section>
  );
}
