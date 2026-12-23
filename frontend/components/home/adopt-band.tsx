import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { age } from "@/lib/format";
import type { Pet } from "@/types/api";

export function AdoptBand({ pets }: { pets: Pet[] }) {
  return (
    <section className="shell mt-16">
      <div className="grid overflow-hidden rounded-panel bg-teal-soft lg:grid-cols-[1fr_1.25fr]">
        <div className="relative min-h-60 lg:min-h-full">
          <Image src="/photos/cat.jpg" alt="An orange and white cat asleep on a bench" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        </div>
        <div className="min-w-0 p-6 sm:p-9">
          <h2 className="section-title">Waiting for a home</h2>
          <p className="mt-1.5 max-w-md">Adoption is free. Write to the owner about your home, and they choose who takes the pet.</p>
          <ul className="mt-5 divide-y divide-[#c4e2e7] border-y border-[#c4e2e7]">
            {pets.map((pet) => (
              <li key={pet.id}>
                <Link href={`/pets/${pet.id}`} className="group flex items-center gap-4 py-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-control bg-white">
                    <Photo path={pet.photo_path} alt="" kind={pet.species?.name} sizes="64px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-ink underline-offset-3 group-hover:underline">{pet.title}</span>
                    <span className="block truncate text-[15px]">
                      {pet.breed}, {age(pet.birth_date)}, {pet.district}
                    </span>
                  </span>
                  {pet.is_rescue && <span className="shrink-0 text-sm font-semibold text-teal">Rescued</span>}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/pets?for=adopt">See all to adopt</ButtonLink>
            <ButtonLink href="/account/pets/new" look="outline">
              Find a home for a pet
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
