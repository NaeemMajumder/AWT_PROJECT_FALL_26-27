import { ViewTransition } from "react";
import Link from "next/link";
import { Clock3 } from "lucide-react";
import { Countdown } from "@/components/countdown";
import { Photo } from "@/components/photo";
import { dateTime, plural, taka } from "@/lib/format";
import type { Auction } from "@/types/api";

export function AuctionCard({ auction }: { auction: Auction }) {
  const live = auction.status === "live";
  return (
    <article className="group relative">
      <ViewTransition name={`auction-${auction.id}`} share="photo" default="none">
        <div className="relative aspect-[4/3] overflow-hidden rounded-photo bg-wash">
          <Photo path={auction.pet.photo_path} alt={auction.pet.title} kind={auction.pet.species?.name} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" zoom />
          <p className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-navy-deep/90 px-3.5 py-2 text-[15px] font-semibold text-white">
            <Clock3 className="size-4 text-sun" aria-hidden />
            {live && auction.end_time ? (
              <>
                Ends in <Countdown to={auction.end_time} over="a moment" className="text-sun" />
              </>
            ) : auction.start_time ? (
              <>Starts {dateTime(auction.start_time)}</>
            ) : (
              "Starts soon"
            )}
          </p>
        </div>
      </ViewTransition>
      <div className="flex items-start justify-between gap-4 pt-3">
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-semibold leading-snug">
            <Link href={`/auctions/${auction.id}`} className="after:absolute after:inset-0 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-teal-bright group-hover:underline underline-offset-3">
              {auction.pet.title}
            </Link>
          </h3>
          <p className="truncate text-[15px] text-body">
            {auction.pet.breed}, {auction.pet.district}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm text-muted">{auction.current_highest_bid ? plural(auction.bidder_count, "bidder") : "Starts at"}</p>
          <p className="text-lg font-bold leading-tight text-navy">{taka(auction.current_highest_bid ?? auction.start_price)}</p>
        </div>
      </div>
    </article>
  );
}
