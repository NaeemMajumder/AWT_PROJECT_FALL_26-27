import Link from "next/link";
import { MapPin, Video, Building2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Rating } from "@/components/ui/stars";
import { clock, taka } from "@/lib/format";
import type { Reviews, VetProfile } from "@/types/api";

export function VetRow({ vet, reviews }: { vet: VetProfile; reviews: Reviews }) {
  const name = vet.user?.name ?? "Vet";
  return (
    <article className="group relative grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <Avatar name={name} className="size-14 text-lg" />
      <div className="min-w-0">
        <h3 className="text-lg font-bold leading-tight">
          <Link href={`/vets/${vet.id}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-3">
            {name}
          </Link>
        </h3>
        <p className="text-body">{vet.specialisation}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="size-4" aria-hidden />
            {vet.upazila}, {vet.district}
          </span>
          <Rating average={reviews.average_rating} total={reviews.total} />
          <span>
            {clock(vet.work_start)} to {clock(vet.work_end)}
          </span>
        </div>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-6 sm:col-span-1 sm:justify-end">
        <div className="sm:text-right">
          <p className="text-lg font-bold leading-tight text-navy">{Number(vet.fee) === 0 ? "Free" : taka(vet.fee)}</p>
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted sm:justify-end">
            {vet.modes.includes("online") && (
              <span className="flex items-center gap-1">
                <Video className="size-4" aria-hidden /> Online
              </span>
            )}
            {vet.modes.includes("chamber") && (
              <span className="flex items-center gap-1">
                <Building2 className="size-4" aria-hidden /> Chamber
              </span>
            )}
          </p>
        </div>
        <span className={buttonClass("outline", "md", "group-hover:border-navy group-hover:bg-navy-soft")} aria-hidden>
          Book a time
        </span>
      </div>
    </article>
  );
}
