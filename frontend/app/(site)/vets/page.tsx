import type { Metadata } from "next";
import { Stethoscope } from "lucide-react";
import { VetRow } from "@/components/cards/vet-row";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { FilterChips } from "@/components/ui/filter-chips";
import { FilterPanel, SortSelect } from "@/components/ui/filters";
import { Pagination } from "@/components/ui/pagination";
import { VetFilterFields } from "@/components/vets/vet-filter-fields";
import { getVetReviews, getVets, one, paginate, withQuery } from "@/lib/catalog";
import { chipsFor } from "@/lib/chips";
import { plural, taka } from "@/lib/format";
import { filterVets, VET_KEYS, VET_SORTS, vetFacets, type VetFilters } from "@/lib/vet-filters";

export const metadata: Metadata = { title: "Book a vet" };

export default async function VetsPage({ searchParams }: PageProps<"/vets">) {
  const query = await searchParams;
  const filters = Object.fromEntries(VET_KEYS.map((key) => [key, one(query, key)])) as VetFilters;
  const vets = await getVets();
  const reviews = Object.fromEntries(await Promise.all(vets.map(async (vet) => [vet.id, await getVetReviews(vet.id)] as const)));
  const ratings = Object.fromEntries(Object.entries(reviews).map(([id, item]) => [id, item.average_rating]));

  const found = filterVets(vets, filters, ratings);
  const facets = vetFacets(vets, filters, ratings);
  const list = paginate(found, one(query, "page"), 10);

  const active = chipsFor("/vets", query);
  active.text("q", (value) => `“${value}”`);
  active.text("mode", (value) => (value === "online" ? "Video call" : "At the chamber"));
  active.list("district", facets.district);
  active.text("fee", (value) => `Up to ${taka(value)}`);
  active.text("rating", (value) => `${value} and up`);
  const { chips } = active;

  return (
    <div className="shell pt-6">
      <h1 className="page-title">Book a vet</h1>
      <p className="mt-1.5 max-w-2xl">Choose a time by video call or at the chamber. We have checked the BVC registration of every vet here.</p>

      <div className="mt-7 grid gap-x-10 gap-y-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside aria-label="Filters">
          <FilterPanel active={chips.length} total={found.length} noun={found.length === 1 ? "vet" : "vets"} clear="/vets" beside={<SortSelect options={VET_SORTS} />}>
            <VetFilterFields facets={facets} />
          </FilterPanel>
        </aside>
        <section aria-label="Results">
          <h2 className="sr-only">Results</h2>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite">{found.length ? plural(found.length, "vet") : "Nobody found"}</p>
            <div className="max-lg:hidden">
              <SortSelect options={VET_SORTS} />
            </div>
          </div>
          {chips.length > 0 && (
            <div className="mb-4">
              <FilterChips chips={chips} clear="/vets" />
            </div>
          )}
          {list.items.length ? (
            <div className="divide-y divide-line border-y border-line">
              {list.items.map((vet) => (
                <VetRow key={vet.id} vet={vet} reviews={reviews[vet.id]} />
              ))}
            </div>
          ) : (
            <Empty
              icon={Stethoscope}
              title="No vet matches all of these"
              action={
                <>
                  <ButtonLink href="/vets?mode=online">See vets on video call</ButtonLink>
                  <ButtonLink href="/vets" look="outline">
                    See all vets
                  </ButtonLink>
                </>
              }
            >
              A video call works from any district, so you do not need a vet near you.
            </Empty>
          )}
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/vets", query, { page })} />
        </section>
      </div>
    </div>
  );
}
