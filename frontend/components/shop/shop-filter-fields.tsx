"use client";

import { Star } from "lucide-react";
import { FilterCheck, FilterGroup, FilterOptions, FilterPrice, FilterRadio } from "@/components/ui/filters";
import { SHOP_PRICES, type ShopFacets } from "@/lib/shop-filters";

export function ShopFilterFields({ facets }: { facets: ShopFacets }) {
  return (
    <div>
      <FilterGroup title="For which pet">
        <FilterOptions name="for" label="For which pet" options={facets.for} />
      </FilterGroup>
      <FilterGroup title="Price">
        <FilterPrice ranges={SHOP_PRICES} counts={facets.prices} />
      </FilterGroup>
      <FilterGroup title="Seller rating">
        <FilterRadio name="rating" label="Seller rating" options={facets.rating.map((option) => ({ ...option, icon: <Star className="size-4.5 fill-[#f0a202] text-[#f0a202]" aria-hidden /> }))} />
      </FilterGroup>
      <FilterGroup title="Stock">
        <FilterCheck name="stock" count={facets.stock}>
          In stock
        </FilterCheck>
      </FilterGroup>
    </div>
  );
}
