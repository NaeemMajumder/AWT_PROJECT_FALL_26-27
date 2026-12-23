"use client";

import { Star } from "lucide-react";
import { FilterGroup, FilterOptions, FilterRadio } from "@/components/ui/filters";
import type { VetFacets } from "@/lib/vet-filters";

export function VetFilterFields({ facets }: { facets: VetFacets }) {
  return (
    <div>
      <FilterGroup title="How you meet">
        <FilterRadio name="mode" label="How you meet" options={facets.mode} />
      </FilterGroup>
      <FilterGroup title="District">
        <FilterOptions name="district" label="District" options={facets.district} searchable="Find a district" />
      </FilterGroup>
      <FilterGroup title="Fee">
        <FilterRadio name="fee" label="Fee" options={facets.fee} />
      </FilterGroup>
      <FilterGroup title="Rating">
        <FilterRadio name="rating" label="Rating" options={facets.rating.map((option) => ({ ...option, icon: <Star className="size-4.5 fill-[#f0a202] text-[#f0a202]" aria-hidden /> }))} />
      </FilterGroup>
    </div>
  );
}
