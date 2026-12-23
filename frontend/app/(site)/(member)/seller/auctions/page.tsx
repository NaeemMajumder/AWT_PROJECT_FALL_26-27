import type { Metadata } from "next";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Countdown } from "@/components/countdown";
import { Photo } from "@/components/photo";
import { AuctionButton } from "@/components/seller/auction-form";
import { Status } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Notice } from "@/components/ui/notice";
import { Pagination } from "@/components/ui/pagination";
import { answerPriceDrop } from "@/lib/actions/auctions";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { dateTime, plural, taka } from "@/lib/format";
import { requireSeller } from "@/lib/session";
import type { MyAuction, Pet } from "@/types/api";

export const metadata: Metadata = { title: "My auctions" };

export default async function SellerAuctionsPage({ searchParams }: PageProps<"/seller/auctions">) {
  await requireSeller();
  const query = await searchParams;
  const [auctions, pets] = await Promise.all([apiAsUser<MyAuction[]>("/auctions/my-auctions"), apiAsUser<Pet[]>("/pets/my")]);
  const running = new Set(auctions.filter((auction) => ["requested", "scheduled", "live", "awaiting_seller"].includes(auction.status)).map((auction) => auction.pet.id));
  const free = pets.filter((pet) => pet.listing_type === "sale" && pet.status === "available" && !running.has(pet.id)).map((pet) => ({ id: pet.id, title: pet.title, price: Number(pet.price) }));
  const kinds = new Map(pets.map((pet) => [pet.id, pet.species?.name]));
  const list = paginate(auctions, one(query, "page"), 10);

  return (
    <>
      <Heading title="My auctions" action={<AuctionButton pets={free} />} />
      {auctions.length === 0 ? (
        <Empty icon={Gavel} title="No auctions yet">
          Auctions suit rare or show quality pets. The admin approves each one, then it goes live by itself.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {list.items.map((auction) => (
            <li key={auction.id} className="py-5">
              <div className="grid grid-cols-[4.5rem_1fr] gap-4 sm:grid-cols-[4.5rem_1fr_auto]">
                <span className="relative aspect-square overflow-hidden rounded-control bg-wash">
                  <Photo path={auction.pet.photo_path} alt="" kind={kinds.get(auction.pet.id)} sizes="72px" />
                </span>
                <div>
                  <h2 className="font-semibold leading-snug">
                    <Link href={`/auctions/${auction.id}`} className="hover:underline">
                      {auction.pet.title}
                    </Link>
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Status of="auction" value={auction.status} />
                    {auction.status === "live" && auction.end_time && (
                      <span className="text-[15px]">
                        Ends in <Countdown to={auction.end_time} over="a moment" className="font-semibold text-ink" />
                      </span>
                    )}
                    {auction.status === "scheduled" && auction.start_time && <span className="text-[15px]">Starts {dateTime(auction.start_time)}</span>}
                    {auction.status === "ended" && auction.end_time && <span className="text-[15px] text-muted">{dateTime(auction.end_time)}</span>}
                  </div>
                </div>
                <div className="col-start-2 sm:col-start-3 sm:text-right">
                  <p className="text-[15px] text-muted">{auction.current_highest_bid ? plural(auction.bidder_count, "bidder") : "Starts at"}</p>
                  <p className="text-lg font-bold text-navy">{taka(auction.current_highest_bid ?? auction.start_price)}</p>
                </div>
              </div>
              {auction.status === "awaiting_seller" && auction.offer_price && (
                <Notice
                  tone="wait"
                  className="mt-4"
                  title="Nobody bid this time"
                  action={
                    <div className="flex flex-wrap gap-2.5">
                      <ConfirmButton look="primary" action={answerPriceDrop.bind(null, auction.id, "accept")} title={`Run again from ${taka(auction.offer_price)}?`} question="A new round starts now and runs just as long as the last one." confirmLabel="Run it again">
                        Run again from {taka(auction.offer_price)}
                      </ConfirmButton>
                      <ConfirmButton action={answerPriceDrop.bind(null, auction.id, "withdraw")} title="Stop the auction?" question="The pet goes back on normal sale at its own price." confirmLabel="Stop it">
                        No, stop it
                      </ConfirmButton>
                    </div>
                  }
                >
                  Do you want to try once more at a lower starting price?
                  {auction.offer_expires_at && (
                    <>
                      {" "}
                      Answer within <Countdown to={auction.offer_expires_at} over="a moment" className="font-semibold" />.
                    </>
                  )}
                </Notice>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/seller/auctions", query, { page })} />
    </>
  );
}
