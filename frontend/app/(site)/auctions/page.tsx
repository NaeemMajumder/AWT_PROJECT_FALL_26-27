import type { Metadata } from "next";
import { Gavel } from "lucide-react";
import { AuctionCard } from "@/components/cards/auction-card";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { getAuctions, one, paginate, withQuery } from "@/lib/catalog";
import { MIN_BID_STEP } from "@/lib/constants";
import { taka } from "@/lib/format";
import type { Auction } from "@/types/api";

export const metadata: Metadata = { title: "Auctions" };

export default async function AuctionsPage({ searchParams }: PageProps<"/auctions">) {
  const query = await searchParams;
  const auctions = await getAuctions();
  const live = auctions.filter((auction) => auction.status === "live");
  const soon = auctions.filter((auction) => auction.status === "scheduled").sort((a, b) => (a.start_time ?? "").localeCompare(b.start_time ?? ""));
  const list = paginate(live, one(query, "page"), 9);

  return (
    <div className="shell pt-6">
      <h1 className="page-title">Auctions</h1>
      <p className="mt-1.5 max-w-2xl">Each bid must be at least {taka(MIN_BID_STEP)} over the last one. The highest bidder when the time ends gets 24 hours to pay.</p>

      {auctions.length === 0 ? (
        <div className="mt-8">
          <Empty icon={Gavel} title="No auctions right now" action={<ButtonLink href="/pets?for=buy">See pets for sale</ButtonLink>}>
            Sellers start new ones often. Look again in the evening.
          </Empty>
        </div>
      ) : (
        <>
          <Group title="Live now" auctions={list.items} empty="Nothing is live at this moment." />
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/auctions", query, { page })} />
          {soon.length > 0 && <Group title="Starting soon" auctions={soon} />}
        </>
      )}
    </div>
  );
}

function Group({ title, auctions, empty }: { title: string; auctions: Auction[]; empty?: string }) {
  return (
    <section className="mt-10">
      <h2 className="section-title mb-5">{title}</h2>
      {auctions.length === 0 ? (
        <p>{empty}</p>
      ) : (
        <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {auctions.map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </div>
      )}
    </section>
  );
}
