import type { Metadata } from "next";
import { Heading } from "@/components/account/heading";
import { SpeciesButton } from "@/components/admin/species-form";
import { Badge } from "@/components/ui/badge";
import { apiAsUser } from "@/lib/api";
import { plural } from "@/lib/format";
import type { Species } from "@/types/api";

export const metadata: Metadata = { title: "Animals and rules" };

export default async function SpeciesPage() {
  const all = await apiAsUser<Species[]>("/species/all");
  const groups = [...new Set(all.map((species) => species.category))];
  return (
    <>
      <Heading title="Animals and rules" note="The site refuses a pet that breaks these rules, before it even reaches you." action={<SpeciesButton groups={groups} />} />
      <ul className="divide-y divide-line border-y border-line">
        {all.map((species) => (
          <li key={species.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
            <div>
              <h2 className="flex flex-wrap items-center gap-2.5 text-lg font-bold">
                {species.name}
                {!species.is_allowed && <Badge tone="bad">Not allowed</Badge>}
              </h2>
              <p>
                {species.min_age_weeks ? `${plural(species.min_age_weeks, "week")} or older` : "Any age"}, {species.vaccination_required ? "vaccine is a must" : "vaccine is not a must"}
              </p>
            </div>
            <SpeciesButton species={species} groups={groups} />
          </li>
        ))}
      </ul>
    </>
  );
}
