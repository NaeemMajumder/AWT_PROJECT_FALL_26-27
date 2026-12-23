import type { Metadata } from "next";
import { PawPrint } from "lucide-react";
import { PetCard } from "@/components/cards/pet-card";
import { PetFilterFields } from "@/components/pets/pet-filter-fields";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { FilterChips } from "@/components/ui/filter-chips";
import { FilterPanel, FilterTabs, SortSelect } from "@/components/ui/filters";
import { Pagination } from "@/components/ui/pagination";
import { getPets, one, paginate, withQuery, type Query } from "@/lib/catalog";
import { chipsFor } from "@/lib/chips";
import { listOf } from "@/lib/facets";
import { many, plural } from "@/lib/format";
import { filterPets, PET_KEYS, PET_SORTS, petFacets, type PetFilters } from "@/lib/pet-filters";

export async function generateMetadata({ searchParams }: PageProps<"/pets">): Promise<Metadata> {
  return { title: heading(read(await searchParams)) };
}

function read(query: Query) {
  return Object.fromEntries(PET_KEYS.map((key) => [key, one(query, key)])) as PetFilters;
}

/** The title says what the list is, like "Dogs for sale in Dhaka" */
function heading(filters: PetFilters) {
  const kinds = listOf(filters.species);
  const places = listOf(filters.district);
  const kind = kinds.length === 1 ? many(kinds[0]) : "pets";
  const base = { buy: `${kind} for sale`, adopt: `${kind} to adopt`, rescue: `rescued ${kind}` }[filters.for] ?? (kinds.length === 1 ? kind : "all pets");
  const place = places.length === 1 ? ` in ${places[0].replace(/(^|\s)\w/g, (letter) => letter.toUpperCase())}` : "";
  const text = base + place;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default async function PetsPage({ searchParams }: PageProps<"/pets">) {
  const query = await searchParams;
  const filters = read(query);
  const pets = await getPets();
  const found = filterPets(pets, filters);
  const facets = petFacets(pets, filters);
  const list = paginate(found, one(query, "page"));

  const active = chipsFor("/pets", query);
  active.text("q", (value) => `“${value}”`);
  active.list("species", facets.species);
  active.list("breed", facets.breed);
  active.list("district", facets.district);
  active.price();
  active.list("age", facets.age);
  active.list("gender", facets.gender);
  active.text("vaccinated", () => "Vaccinated");
  active.text("rescued", () => "Rescued");
  const { chips } = active;
  const clear = withQuery("/pets", {}, { for: filters.for || null, sort: filters.sort || null });

  return (
    <div className="shell pt-6">
      <h1 className="page-title">{heading(filters)}</h1>
      <div className="mt-4">
        <FilterTabs
          name="for"
          label="Buy or adopt"
          resets={["min", "max", "rescued"]}
          options={[
            { value: "", label: "All" },
            { value: "buy", label: "For sale" },
            { value: "adopt", label: "To adopt" },
            { value: "rescue", label: "Rescued" },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside aria-label="Filters">
          <FilterPanel active={chips.length} total={found.length} noun={found.length === 1 ? "pet" : "pets"} clear={clear} beside={<SortSelect options={PET_SORTS} />}>
            <PetFilterFields facets={facets} />
          </FilterPanel>
        </aside>

        <section aria-label="Results">
          <h2 className="sr-only">Results</h2>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite">
              {list.total === 0 ? "Nothing found" : list.pages > 1 ? `${list.from} to ${list.to} of ${plural(list.total, "pet")}` : plural(list.total, "pet")}
            </p>
            <div className="max-lg:hidden">
              <SortSelect options={PET_SORTS} />
            </div>
          </div>
          {chips.length > 0 && (
            <div className="mb-6">
              <FilterChips chips={chips} clear={clear} />
            </div>
          )}

          {list.items.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
              {list.items.map((pet, index) => (
                <PetCard key={pet.id} pet={pet} priority={index < 4} />
              ))}
            </div>
          ) : (
            <Empty
              icon={PawPrint}
              title={pets.length ? "No pets match all of these" : "No pets are listed right now"}
              action={
                <>
                  {chips.length > 0 && <ButtonLink href={chips[chips.length - 1].href}>Remove “{chips[chips.length - 1].label.replace(/[“”]/g, "")}”</ButtonLink>}
                  <ButtonLink href="/pets" look="outline">
                    See all pets
                  </ButtonLink>
                </>
              }
            >
              {pets.length ? "Take one filter away to see more." : "New pets come in every day. Look again tomorrow."}
            </Empty>
          )}
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/pets", query, { page })} />
        </section>
      </div>
    </div>
  );
}
