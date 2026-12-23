import type { Metadata } from "next";
import { PawPrint } from "lucide-react";
import { PetCard } from "@/components/cards/pet-card";
import { PetFilterFields } from "@/components/pets/pet-filter-fields";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { FilterChips } from "@/components/ui/filter-chips";
import { FilterPanel, FilterTabs, SortSelect } from "@/components/ui/filters";
import { Pagination } from "@/components/ui/pagination";
import { getPets, getSpecies, one, paginate, withQuery, type Query } from "@/lib/catalog";
import { cleanNumber } from "@/lib/bangla";
import { many, plural, taka } from "@/lib/format";
import { AGES, filterPets, PET_SORTS, type PetFilters } from "@/lib/pet-filters";

export async function generateMetadata({ searchParams }: PageProps<"/pets">): Promise<Metadata> {
  return { title: heading(read(await searchParams)) };
}

function read(query: Query): PetFilters {
  return {
    q: one(query, "q"),
    for: one(query, "for"),
    species: one(query, "species"),
    district: one(query, "district"),
    max: one(query, "max"),
    age: one(query, "age"),
    vaccinated: one(query, "vaccinated"),
    sort: one(query, "sort"),
  };
}

function heading(filters: PetFilters) {
  const kind = filters.species ? many(filters.species) : "pets";
  const place = filters.district ? ` in ${filters.district}` : "";
  const base = { buy: `${kind} for sale`, adopt: `${kind} to adopt`, rescue: `rescued ${kind}` }[filters.for] ?? kind;
  const text = (filters.for || filters.species ? base : "all pets") + place;
  return capital(text);
}

function capital(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default async function PetsPage({ searchParams }: PageProps<"/pets">) {
  const query = await searchParams;
  const filters = read(query);
  const [pets, species] = await Promise.all([getPets(), getSpecies()]);
  const found = filterPets(pets, filters);
  const list = paginate(found, one(query, "page"));
  const change = (values: Record<string, string | null>) => withQuery("/pets", query, { ...values, page: null });

  const chips = [
    filters.q && { label: `“${filters.q}”`, href: change({ q: null }) },
    filters.species && { label: capital(many(filters.species)), href: change({ species: null }) },
    filters.district && { label: filters.district, href: change({ district: null }) },
    filters.max && { label: `Up to ${taka(cleanNumber(filters.max) || 0)}`, href: change({ max: null }) },
    filters.age && { label: AGES.find((item) => item.value === filters.age)?.label ?? filters.age, href: change({ age: null }) },
    filters.vaccinated && { label: "Vaccinated", href: change({ vaccinated: null }) },
  ].filter((chip) => !!chip);

  return (
    <div className="shell pt-6">
      <h1 className="page-title">{heading(filters)}</h1>
      <div className="mt-4">
        <FilterTabs
          name="for"
          label="Buy or adopt"
          options={[
            { value: "", label: "All" },
            { value: "buy", label: "For sale" },
            { value: "adopt", label: "To adopt" },
            { value: "rescue", label: "Rescued" },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[250px_1fr]">
        <aside aria-label="Filters">
          <FilterPanel active={chips.length} total={found.length} noun={found.length === 1 ? "pet" : "pets"}>
            <PetFilterFields species={species.map((item) => item.name)} />
          </FilterPanel>
        </aside>

        <section aria-label="Results">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-body">
              {list.total === 0 ? "Nothing found" : list.pages > 1 ? `${list.from} to ${list.to} of ${plural(list.total, "pet")}` : plural(list.total, "pet")}
            </p>
            <SortSelect options={PET_SORTS} />
          </div>
          {chips.length > 0 && (
            <div className="mb-6">
              <FilterChips chips={chips} clear={filters.for ? `/pets?for=${filters.for}` : "/pets"} />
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
              title={pets.length ? "No pets match these filters" : "No pets are listed right now"}
              action={
                <>
                  {chips.length > 0 && <ButtonLink href={filters.for ? `/pets?for=${filters.for}` : "/pets"}>Clear the filters</ButtonLink>}
                  <ButtonLink href="/pets" look="outline">
                    See all pets
                  </ButtonLink>
                </>
              }
            >
              {filters.district ? `Try another district near ${filters.district}, or a higher price.` : "Try fewer filters, or look again tomorrow. New pets come in every day."}
            </Empty>
          )}
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/pets", query, { page })} />
        </section>
      </div>
    </div>
  );
}
