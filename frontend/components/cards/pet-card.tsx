import { ViewTransition } from "react";
import Link from "next/link";
import { MapPin, Syringe } from "lucide-react";
import { Photo } from "@/components/photo";
import { age, taka } from "@/lib/format";
import type { Pet } from "@/types/api";

export function PetCard({ pet, priority }: { pet: Pet; priority?: boolean }) {
  return (
    <article className="group relative">
      <ViewTransition name={`pet-${pet.id}`} share="photo" default="none">
        <div className="relative aspect-[4/5] overflow-hidden rounded-photo bg-wash">
          <Photo
            path={pet.photo_path}
            alt={pet.title}
            kind={pet.species?.name}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            zoom
          />
          {pet.is_rescue && (
            <span className="absolute left-2.5 top-2.5 rounded-[6px] bg-white px-2 py-0.5 text-sm font-semibold text-ink">Rescued</span>
          )}
        </div>
      </ViewTransition>
      <div className="pt-3">
        <p className="text-lg font-bold leading-tight text-navy">{pet.listing_type === "adoption" ? "Free to adopt" : taka(pet.price)}</p>
        <h3 className="mt-1 line-clamp-2 font-semibold leading-snug">
          <Link href={`/pets/${pet.id}`} className="after:absolute after:inset-0 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-teal-bright group-hover:underline underline-offset-3">
            {pet.title}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-[15px] text-body">
          {pet.breed}, {age(pet.birth_date)}
        </p>
        <p className="mt-1.5 flex items-center gap-3 text-sm text-muted">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{pet.district}</span>
          </span>
          {pet.vaccinated && (
            <span className="flex shrink-0 items-center gap-1 text-good">
              <Syringe className="size-4" aria-hidden />
              Vaccinated
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
