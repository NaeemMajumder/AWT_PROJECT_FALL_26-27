"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Countdown } from "@/components/countdown";
import { useServerForm } from "@/components/forms/use-server-form";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, MoneyInput } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { placeBid } from "@/lib/actions/auctions";
import { MIN_BID_STEP } from "@/lib/constants";
import { dateTime, plural, taka } from "@/lib/format";
import { bidSchema } from "@/lib/schemas";
import type { Auction, MyBid } from "@/types/api";

interface Props {
  auction: Auction;
  myBid: MyBid | null;
  loggedIn: boolean;
  mine: boolean;
}

export function BidBox({ auction, myBid, loggedIn, mine }: Props) {
  const router = useRouter();
  const live = auction.status === "live";
  const wasHighest = useRef(myBid?.is_highest ?? false);
  const minimum = auction.minimum_next_bid;

  // New bids from other people show up without a reload. It rests while the tab is hidden.
  useEffect(() => {
    if (!["live", "scheduled"].includes(auction.status)) return;
    const timer = setInterval(() => document.visibilityState === "visible" && router.refresh(), 8000);
    return () => clearInterval(timer);
  }, [auction.status, router]);

  useEffect(() => {
    if (wasHighest.current && myBid && !myBid.is_highest && auction.status === "live") {
      toast.warning(`Someone bid more. The next bid is ${taka(auction.minimum_next_bid)}.`);
    }
    wasHighest.current = myBid?.is_highest ?? false;
  }, [myBid, auction.minimum_next_bid, auction.status]);

  return (
    <div className="rounded-panel bg-navy p-5 text-[#c9d5f0] sm:p-7">
      {live && auction.end_time ? (
        <>
          <p className="mb-3 font-semibold text-white">Ends in</p>
          {/* The server closes auctions once a minute, so there can be a short wait after zero */}
          <Countdown to={auction.end_time} over="Time is up. Finding the winner now." size="lg" onOver={() => setTimeout(() => router.refresh(), 4000)} className="text-lg font-bold text-sun" />
        </>
      ) : auction.status === "scheduled" ? (
        <p className="text-xl font-bold text-white">{auction.start_time ? `Starts ${dateTime(auction.start_time)}` : "Starts soon"}</p>
      ) : (
        <p className="text-xl font-bold text-white">This auction has ended</p>
      )}

      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
        <div>
          <dt>{auction.current_highest_bid ? (live ? "Highest bid" : "Last bid") : "Starting price"}</dt>
          <dd key={auction.current_highest_bid} className="roll text-3xl font-bold text-white">
            {taka(auction.current_highest_bid ?? auction.start_price)}
          </dd>
        </div>
        <div>
          <dt>People bidding</dt>
          <dd className="text-3xl font-bold text-white">{auction.bidder_count}</dd>
        </div>
      </dl>

      <div className="mt-6 rounded-control bg-white p-4 text-body sm:p-5">
        {!live ? (
          myBid?.won ? (
            <Notice tone="good" title="You won this auction" action={<Link href="/account/orders" className={buttonClass("primary", "sm")}>Pay now</Link>}>
              Pay within 24 hours or the pet goes back to the seller.
            </Notice>
          ) : (
            <p>{auction.status === "scheduled" ? "Bidding opens at the start time. This page changes by itself." : "Bidding is closed."}</p>
          )
        ) : mine ? (
          <p>This is your auction. You can not bid on it.</p>
        ) : !loggedIn ? (
          <>
            <p className="mb-3">
              The next bid is <strong className="text-ink">{taka(minimum)}</strong> or more.
            </p>
            <Link href={`/login?next=${encodeURIComponent(`/auctions/${auction.id}`)}`} className={buttonClass("sun", "lg", "w-full")}>
              Log in to bid
            </Link>
          </>
        ) : myBid?.is_highest ? (
          <Notice tone="good" title="You are the highest bidder">
            Your bid is {taka(myBid.my_amount)}. We tell you if someone bids more.
          </Notice>
        ) : myBid && myBid.edits_left === 0 ? (
          <Notice tone="wait" title="You have used all your raises">
            You can raise a bid 3 times in one auction. Your last bid was {taka(myBid.my_amount)}.
          </Notice>
        ) : (
          <BidForm key={minimum} auctionId={auction.id} minimum={minimum} myBid={myBid} />
        )}
      </div>
    </div>
  );
}

function BidForm({ auctionId, minimum, myBid }: { auctionId: string; minimum: number; myBid: MyBid | null }) {
  const { form, submit, busy, error, problem } = useServerForm(
    bidSchema,
    { amount: String(minimum) },
    async (values) => {
      if (Number(values.amount) < minimum) {
        return { ok: false as const, error: "Your bid is too low", fields: { amount: `Bid ${taka(minimum)} or more` } };
      }
      return placeBid(auctionId, !!myBid, values);
    },
    (_, message) => toast.success(message),
  );

  return (
    <form onSubmit={submit} noValidate>
      {myBid && (
        <p className="mb-3">
          Someone bid more than your {taka(myBid.my_amount)}. You can raise it {plural(myBid.edits_left, "more time")}.
        </p>
      )}
      {problem && !error("amount") && (
        <Notice tone="bad" className="mb-4">
          {problem}
        </Notice>
      )}
      <Field id="amount" label={myBid ? "Your new bid" : "Your bid"} hint={`At least ${taka(minimum)}`} error={error("amount")}>
        <MoneyInput id="amount" className="!text-xl font-bold" error={error("amount")} {...form.register("amount")} />
      </Field>
      <div className="mt-3 flex gap-2">
        {[0, 1, 2].map((step) => (
          <button
            key={step}
            type="button"
            className="min-h-10 flex-1 rounded-control border border-[#b9c3d3] text-[15px] font-semibold text-ink hover:border-navy hover:bg-navy-soft"
            onClick={() => form.setValue("amount", String(minimum + step * MIN_BID_STEP), { shouldValidate: true })}
          >
            {taka(minimum + step * MIN_BID_STEP)}
          </button>
        ))}
      </div>
      <Button type="submit" look="sun" size="lg" className="mt-4 w-full" busy={busy} busyText="Placing your bid">
        {myBid ? "Raise my bid" : "Place bid"}
      </Button>
      <p className="mt-3 text-sm text-muted">A bid is a promise to buy. You can not take it back.</p>
    </form>
  );
}
