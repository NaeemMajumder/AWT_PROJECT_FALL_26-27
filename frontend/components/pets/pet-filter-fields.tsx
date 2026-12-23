"use client";

import { FilterCheck, FilterSelect, FilterText, useFilter } from "@/components/ui/filters";
import { DISTRICTS } from "@/lib/constants";
import { AGES } from "@/lib/pet-filters";

export function PetFilterFields({ species }: { species: string[] }) {
  const { get } = useFilter();
  const free = get("for") === "adopt" || get("for") === "rescue";

  return (
    <div className="space-y-5">
      <FilterSelect name="species" label="Kind of pet">
        <option value="">Any kind</option>
        {species.map((name) => (
          <option key={name} value={name.toLowerCase()}>
            {name}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect name="district" label="District">
        <option value="">Anywhere in Bangladesh</option>
        {DISTRICTS.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </FilterSelect>
      {!free && <FilterText name="max" label="Highest price" prefix="৳" inputMode="numeric" placeholder="50000" autoComplete="off" />}
      <FilterSelect name="age" label="Age">
        <option value="">Any age</option>
        {AGES.map((age) => (
          <option key={age.value} value={age.value}>
            {age.label}
          </option>
        ))}
      </FilterSelect>
      <FilterCheck name="vaccinated">Vaccinated only</FilterCheck>
    </div>
  );
}
