"use client";

import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { many } from "@/lib/format";

export interface Facet {
  species: string;
  sale: boolean;
  district: string;
}

export interface Slide {
  id: string;
  species: string;
  sale: boolean;
  src: string;
  title: string;
  note: string;
}

interface Props {
  species: string[];
  facets: Facet[];
  slides: Slide[];
}

/**
 * The first thing on the site is a sentence you finish yourself.
 * The photo is a real listing and changes with your answer.
 */
export function Finder({ species, facets, slides }: Props) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [sale, setSale] = useState(true);
  const [kind, setKind] = useState("");
  const [district, setDistrict] = useState("");

  const fits = (item: { species: string; sale: boolean }) => item.sale === sale && (!kind || item.species === kind);
  const districts = [...new Set(facets.filter(fits).map((item) => item.district))].sort();
  const place = districts.includes(district) ? district : "";
  const count = facets.filter((item) => fits(item) && (!place || item.district === place)).length;
  const slide = slides.find(fits) ?? slides.find((item) => item.species === kind) ?? (kind ? null : slides[0]);
  const what = kind ? (count === 1 ? kind.toLowerCase() : many(kind)) : count === 1 ? "pet" : "pets";

  function search() {
    const params = new URLSearchParams({ for: sale ? "buy" : "adopt" });
    if (kind) params.set("species", kind.toLowerCase());
    if (place) params.set("district", place);
    start(() => router.push(`/pets?${params}`));
  }

  return (
    <section className="shell grid items-stretch gap-6 pt-5 lg:grid-cols-[1fr_1.12fr] lg:gap-10 lg:pt-8">
      <div className="flex flex-col justify-center lg:py-10">
        <h1 className="sr-only">Buy or adopt a pet in Bangladesh</h1>
        <div className="text-[clamp(2rem,4.6vw,3.35rem)] font-bold leading-[1.3] tracking-[-0.02em] text-ink">
          I want to{" "}
          <Pick label="Buy or adopt" value={sale ? "buy" : "adopt"} onChange={(event) => setSale(event.target.value === "buy")}>
            <option value="buy">buy</option>
            <option value="adopt">adopt</option>
          </Pick>{" "}
          <span className="whitespace-nowrap">
            a{" "}
            <Pick label="Kind of pet" value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="">pet</option>
              {species.map((name) => (
                <option key={name} value={name}>
                  {name.toLowerCase()}
                </option>
              ))}
            </Pick>
          </span>{" "}
          <span className="whitespace-nowrap">
            in{" "}
            <Pick label="District" value={place} onChange={(event) => setDistrict(event.target.value)}>
              <option value="">any district</option>
              {districts.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </Pick>
          </span>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button size="lg" busy={busy} onClick={search}>
            {count ? `See ${count} ${what}` : `See all ${sale ? "pets for sale" : "pets to adopt"}`}
          </Button>
          {count === 0 && <p className="text-body">No {what} here right now.</p>}
        </div>
        <p className="mt-8 max-w-md border-t border-line pt-5 text-[17px]">
          We check every pet before it is listed. You pay only after the seller says yes to you.
        </p>
      </div>

      <div className="relative min-h-80 overflow-hidden rounded-panel bg-wash sm:min-h-105 lg:min-h-135">
        <Image
          key={slide?.src ?? "/photos/dog.jpg"}
          src={slide?.src ?? "/photos/park.jpg"}
          alt={slide?.title ?? "A dog sitting in a park"}
          fill
          priority
          sizes="(min-width: 1024px) 660px, 100vw"
          className="swap-in object-cover object-[50%_25%]"
        />
        {slide && (
          <Link
            key={slide.id}
            href={`/pets/${slide.id}`}
            className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-control bg-white px-4 py-3 hover:bg-navy-soft sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-sm"
          >
            <span className="min-w-0">
              <span className="block truncate font-bold text-ink">{slide.title}</span>
              <span className="block truncate text-[15px] text-body">{slide.note}</span>
            </span>
            <span className="text-link shrink-0">View</span>
          </Link>
        )}
      </div>
    </section>
  );
}

function Pick({ label, className, ...rest }: ComponentProps<"select"> & { label: string }) {
  return (
    <select
      aria-label={label}
      className={clsx("pick", className)}
      {...rest}
    />
  );
}
