import type { Metadata } from "next";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Countdown } from "@/components/countdown";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { MIN_BID_STEP } from "@/lib/constants";
import { dateTime, plural, taka } from "@/lib/format";
import type { MyBid } from "@/types/api";

export const metadata: Metadata = { title: "Bids" };

export default async function BidsPage({ searchParams }: PageProps<"/account/bids">) {
  const query = await searchParams;
  const bids = await apiAsUser<MyBid[]>("/auctions/my-bids");
  const list = paginate(bids, one(query, "page"), 10);

  return (
    <>
      <Heading title="Bids" />
      {bids.length === 0 ? (
        <Empty icon={Gavel} title="You have not bid on anything" action={<ButtonLink href="/auctions">See live auctions</ButtonLink>}>
          Your bids and whether you are ahead show up here.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {list.items.map((bid) => {
            const live = bid.auction_status === "live";
            return (
              <li key={bid.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold">
                    <Link href={`/auctions/${bid.auction_id}`} className="hover:underline">
                      {bid.pet_title}
                    </Link>
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {bid.won ? <Badge tone="good">You won</Badge> : live ? bid.is_highest ? <Badge tone="good">You are ahead</Badge> : <Badge tone="bad">Someone bid more</Badge> : <Badge>Ended</Badge>}
                    {live && bid.end_time && (
                      <span>
                        Ends in <Countdown to={bid.end_time} over="a moment" className="font-semibold text-ink" />
                      </span>
                    )}
                    {!live && bid.end_time && <span className="text-muted">Ended {dateTime(bid.end_time)}</span>}
                  </div>
                  <p className="mt-2">
                    Your bid <strong className="text-ink">{taka(bid.my_amount)}</strong>
                    {bid.current_highest_bid && !bid.is_highest && (
                      <>
                        , highest <strong className="text-ink">{taka(bid.current_highest_bid)}</strong>
                      </>
                    )}
                  </p>
                </div>
                {bid.won ? (
                  <ButtonLink href="/account/orders" look="sun">
                    Go to payment
                  </ButtonLink>
                ) : live && !bid.is_highest && bid.edits_left > 0 ? (
                  <div className="text-right max-sm:w-full max-sm:text-left">
                    <ButtonLink href={`/auctions/${bid.auction_id}`} look="sun">
                      Bid {taka((bid.current_highest_bid ?? bid.my_amount) + MIN_BID_STEP)}
                    </ButtonLink>
                    <p className="mt-1.5 text-sm text-muted">{plural(bid.edits_left, "raise")} left</p>
                  </div>
                ) : live && !bid.is_highest ? (
                  <p className="text-muted">No raises left</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/bids", query, { page })} />
    </>
  );
}
