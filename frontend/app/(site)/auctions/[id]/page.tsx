import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BidBox } from "@/components/auctions/bid-box";
import { AuctionCard } from "@/components/cards/auction-card";
import { Facts } from "@/components/facts";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Rating } from "@/components/ui/stars";
import { api } from "@/lib/api";
import { getAuction, getAuctions, getSellerReviews, getSpecies } from "@/lib/catalog";
import { MAX_BID_EDITS, MIN_BID_STEP } from "@/lib/constants";
import { age, date, taka } from "@/lib/format";
import { getUser } from "@/lib/session";
import type { MyBid } from "@/types/api";

export async function generateMetadata({ params }: PageProps<"/auctions/[id]">): Promise<Metadata> {
  const auction = await getAuction((await params).id);
  return { title: auction ? `Auction: ${auction.pet.title}` : "Auction not found" };
}

export default async function AuctionPage({ params }: PageProps<"/auctions/[id]">) {
  const auction = await getAuction((await params).id);
  if (!auction) notFound();
  const { pet } = auction;
  const user = await getUser();
  const mine = user?.id === pet.owner_id;
  if (["requested", "rejected"].includes(auction.status) && !mine && user?.role !== "admin") notFound();

  const [bids, others, reviews, species] = await Promise.all([
    user && !mine ? api<MyBid[]>("/auctions/my-bids", { auth: true }).catch(() => []) : [],
    getAuctions(),
    getSellerReviews(pet.owner_id),
    getSpecies(),
  ]);
  const myBid = bids.find((bid) => bid.auction_id === auction.id) ?? null;
  const more = others.filter((other) => other.id !== auction.id).slice(0, 3);

  return (
    <div className="shell">
      <Breadcrumbs items={[{ href: "/auctions", label: "Auctions" }]} current={pet.title} />
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <ViewTransition name={`auction-${auction.id}`} share="photo" default="none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-wash">
              <Photo path={pet.photo_path} alt={pet.title} kind={species.find((item) => item.id === pet.species_id)?.name} sizes="(min-width: 1024px) 660px, 100vw" priority />
            </div>
          </ViewTransition>
        </div>
        <div className="lg:row-span-2">
          <div className="lg:sticky lg:top-24">
            <h1 className="text-[2rem] font-bold leading-tight tracking-tight">{pet.title}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[17px]">
              {pet.breed}, {pet.district} {pet.vaccinated && <Badge tone="good">Vaccinated</Badge>}
              {auction.round_no > 1 && <Badge tone="info">Round {auction.round_no}</Badge>}
            </p>
            <div className="mt-5">
              <BidBox auction={auction} myBid={myBid} loggedIn={!!user} mine={mine} />
            </div>
          </div>
        </div>
        <div className="space-y-10">
          <Facts
            items={[
              ["Age", `${age(pet.birth_date)}, born ${date(pet.birth_date)}`],
              ["Gender", { male: "Male", female: "Female", unknown: "Not known" }[pet.gender]],
              ["Vaccine", pet.vaccinated ? "Given" : "Not given"],
              ["Place", `${pet.area}, ${pet.district}`],
              ["Seller", <Rating key="seller" average={reviews.average_rating} total={reviews.total} />],
              ["Starting price", taka(auction.start_price)],
            ]}
          />
          <section>
            <h2 className="section-title">Bidding rules</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-teal">
              <li>Every bid is at least {taka(MIN_BID_STEP)} over the highest one.</li>
              <li>You have one bid per auction and can raise it {MAX_BID_EDITS} times.</li>
              <li>A bid in the last 5 minutes adds 5 more minutes, so nobody wins by waiting for the last second.</li>
              <li>Others see the highest amount and the number of bidders, never your name.</li>
              <li>The winner has 24 hours to pay.</li>
            </ul>
            <p className="mt-4">
              <Link href="/help#auctions" className="text-link">
                More about auctions
              </Link>
            </p>
          </section>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title mb-6">Other auctions</h2>
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((other) => (
              <AuctionCard key={other.id} auction={other} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
