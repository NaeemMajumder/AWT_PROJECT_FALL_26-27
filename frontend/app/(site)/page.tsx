import { AuctionCard } from "@/components/cards/auction-card";
import { PetCard } from "@/components/cards/pet-card";
import { ProductCard } from "@/components/cards/product-card";
import { VetRow } from "@/components/cards/vet-row";
import { AdoptBand } from "@/components/home/adopt-band";
import { AuctionBand } from "@/components/home/auction-band";
import { Finder } from "@/components/home/finder";
import { Kinds } from "@/components/home/kinds";
import { grid, Section } from "@/components/home/section";
import { Steps } from "@/components/home/steps";
import { getAuctions, getPets, getProducts, getSpecies, getVetReviews, getVets } from "@/lib/catalog";
import { age, photo, taka } from "@/lib/format";

export default async function HomePage() {
  const [species, pets, products, auctions, vets] = await Promise.all([getSpecies(), getPets(), getProducts(), getAuctions(), getVets()]);

  const slides = pets
    .filter((pet) => pet.photo_path && pet.species)
    .map((pet) => ({
      id: pet.id,
      species: pet.species!.name,
      sale: pet.listing_type === "sale",
      src: photo(pet.photo_path)!,
      title: pet.title,
      note: `${pet.listing_type === "sale" ? taka(pet.price) : "Free to adopt"}, ${age(pet.birth_date)}, ${pet.district}`,
    }))
    .filter((slide, index, list) => list.findIndex((other) => other.species === slide.species && other.sale === slide.sale) === index);

  const facets = pets.map((pet) => ({ species: pet.species?.name ?? "", sale: pet.listing_type === "sale", district: pet.district }));
  const kinds = species
    .map((kind) => ({ name: kind.name, count: facets.filter((item) => item.species === kind.name).length }))
    .sort((a, b) => b.count - a.count);
  const forSale = pets.filter((pet) => pet.listing_type === "sale").slice(0, 8);
  const adopt = pets.filter((pet) => pet.listing_type === "adoption");
  const live = [...auctions].sort((a, b) => Number(b.status === "live") - Number(a.status === "live"));
  const topVets = vets.slice(0, 3);
  const vetReviews = await Promise.all(topVets.map((vet) => getVetReviews(vet.id)));

  return (
    <>
      <Finder species={kinds.map((kind) => kind.name)} facets={facets} slides={slides} />
      <Kinds kinds={kinds} />

      {forSale.length > 0 && (
        <Section title="New pets for sale" href="/pets?for=buy" link="See all pets for sale">
          <div className={grid}>
            {forSale.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        </Section>
      )}

      <AuctionBand auctions={live} />
      {live.length > 1 && (
        <section className="shell mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" aria-label="More auctions">
          {live.slice(1, 4).map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </section>
      )}

      {adopt.length > 0 && <AdoptBand pets={adopt.slice(0, 3)} />}

      {products.length > 0 && (
        <Section title="Food and supplies" note="Sold by approved shops. Pay online or in cash when it arrives." href="/shop" link="Go to the shop">
          <div className={grid}>
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Section>
      )}

      {topVets.length > 0 && (
        <Section title="Talk to a vet" note="By video call or at the chamber. Every vet is registered with the BVC." href="/vets" link="See all vets">
          <div className="divide-y divide-line border-y border-line">
            {topVets.map((vet, index) => (
              <VetRow key={vet.id} vet={vet} reviews={vetReviews[index]} />
            ))}
          </div>
        </Section>
      )}

      <Steps />
    </>
  );
}
