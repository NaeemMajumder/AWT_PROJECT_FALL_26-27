"use client";

import { FilterCheck, FilterGroup, FilterOptions, FilterPrice, useFilter } from "@/components/ui/filters";
import { PET_PRICES, type PetFacets } from "@/lib/pet-filters";

export function PetFilterFields({ facets }: { facets: PetFacets }) {
  const { get } = useFilter();
  const free = get("for") === "adopt";

  return (
    <div>
      <FilterGroup title="Kind of pet">
        <FilterOptions name="species" label="Kind of pet" options={facets.species} limit={7} resets={["breed"]} />
      </FilterGroup>
      <FilterGroup title="District">
        <FilterOptions name="district" label="District" options={facets.district} limit={5} searchable="Find a district" />
      </FilterGroup>
      {!free && (
        <FilterGroup title="Price">
          <FilterPrice ranges={PET_PRICES} counts={facets.prices} />
        </FilterGroup>
      )}
      <FilterGroup title="Age">
        <FilterOptions name="age" label="Age" options={facets.age} />
      </FilterGroup>
      <FilterGroup title="Health and background">
        <FilterCheck name="vaccinated" count={facets.vaccinated}>
          Vaccinated
        </FilterCheck>
        {get("for") !== "rescue" && (
          <FilterCheck name="rescued" count={facets.rescued}>
            Rescued
          </FilterCheck>
        )}
      </FilterGroup>
      <FilterGroup title="Breed" open={!!get("species") || !!get("breed")}>
        <FilterOptions name="breed" label="Breed" options={facets.breed} limit={5} searchable="Find a breed" />
      </FilterGroup>
      <FilterGroup title="Gender" open={!!get("gender")}>
        <FilterOptions name="gender" label="Gender" options={facets.gender} />
      </FilterGroup>
    </div>
  );
}
