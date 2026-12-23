import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui/button";
import { age, dateTime, plural, taka } from "@/lib/format";
import type { Auction } from "@/types/api";

/** The one dark block on the page. Auctions run out of time, everything else can wait. */
export function AuctionBand({ auctions }: { auctions: Auction[] }) {
  const [first, ...rest] = auctions;
  if (!first) return null;
  const live = first.status === "live" && first.end_time;

  return (
    <section className="mt-16 bg-navy text-[#c9d5f0]">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-12 md:py-14">
        <Link href={`/auctions/${first.id}`} className="group relative block aspect-[4/3] overflow-hidden rounded-photo bg-navy-deep">
          <Photo path={first.pet.photo_path} alt={first.pet.title} sizes="(min-width: 768px) 640px, 100vw" zoom />
        </Link>
        <div>
          <h2 className="text-lg font-semibold !text-sun">{live ? "This auction is ending" : "Coming auction"}</h2>
          <p className="mt-1 text-3xl font-bold leading-tight text-white">{first.pet.title}</p>
          <p className="mt-1 text-[17px]">
            {first.pet.breed}, {age(first.pet.birth_date)}, {first.pet.district}
          </p>
          {live ? <Countdown to={first.end_time!} over="Closing now" size="lg" className="mt-6" /> : first.start_time && <p className="mt-6 text-xl font-bold text-white">Starts {dateTime(first.start_time)}</p>}
          <dl className="mt-6 flex gap-10">
            <div>
              <dt>{first.current_highest_bid ? "Highest bid" : "Starts at"}</dt>
              <dd className="text-2xl font-bold text-white">{taka(first.current_highest_bid ?? first.start_price)}</dd>
            </div>
            <div>
              <dt>Bidders</dt>
              <dd className="text-2xl font-bold text-white">{first.bidder_count}</dd>
            </div>
          </dl>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={`/auctions/${first.id}`} look="sun" size="lg">
              {live ? `Bid ${taka(first.minimum_next_bid)} or more` : "See the auction"}
            </ButtonLink>
            {rest.length > 0 && (
              <Link href="/auctions" className="font-semibold text-white underline underline-offset-4 hover:text-sun">
                {plural(rest.length, "more auction")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
