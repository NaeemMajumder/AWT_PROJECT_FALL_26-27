import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { SearchBox } from "@/components/admin/search-box";
import { VideoButton } from "@/components/admin/video-button";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { getPeople } from "@/lib/admin";
import { getAuctions, getPets, getProducts, getSpecies, includes, one, paginate, withQuery } from "@/lib/catalog";
import { categoryLabel } from "@/lib/constants";
import { photosOf, plural, taka } from "@/lib/format";
import type { GalleryKind } from "@/lib/actions/gallery";
import type { Pet, Product } from "@/types/api";

export const metadata: Metadata = { title: "Listings" };

interface Row {
  id: string;
  kind: GalleryKind;
  title: string;
  href: string;
  what?: string;
  price: string;
  owner: string;
  photos: string[];
  video: string | null;
}

/** Everything people can see right now, to check the photos and to add a video */
export default async function ListingsPage({ searchParams }: PageProps<"/admin/listings">) {
  const query = await searchParams;
  const show = one(query, "show") === "products" ? "products" : "";
  const q = one(query, "q");
  const [pets, auctions, products, species, people] = await Promise.all([getPets(), getAuctions(), getProducts(), getSpecies(), getPeople()]);
  const kinds = new Map(species.map((item) => [item.id, item.name]));

  const pet = (item: Pet, href: string, price: string): Row => ({
    id: item.id,
    kind: "pets",
    title: item.title,
    href,
    what: kinds.get(item.species_id),
    price,
    owner: item.owner_id,
    photos: photosOf(item),
    video: item.video_url,
  });
  const product = (item: Product): Row => ({
    id: item.id,
    kind: "products",
    title: item.name,
    href: `/shop/${item.id}`,
    what: item.category,
    price: taka(item.price),
    owner: item.seller_id,
    photos: photosOf(item),
    video: item.video_url,
  });
  const match = (row: Row) => !q || includes(row.title, q) || includes(row.what, q) || includes(people.get(row.owner)?.name, q);
  const rows = {
    "": [
      ...auctions.map((item) => pet(item.pet, `/auctions/${item.id}`, "In an auction")),
      ...pets.map((item) => pet(item, `/pets/${item.id}`, item.listing_type === "adoption" ? "Free to adopt" : taka(item.price))),
    ].filter(match),
    products: products.map(product).filter(match),
  };
  const list = paginate(rows[show], one(query, "page"), 20);

  return (
    <>
      <Heading title="Listings" />
      <SearchBox label="Search listings" placeholder="Title, kind or seller" />
      <div className="mt-4">
        <Tabs
          label="Kind of listing"
          active={show}
          tabs={[
            { value: "", label: "Pets", count: rows[""].length, href: withQuery("/admin/listings", { q }, {}) },
            { value: "products", label: "Products", count: rows.products.length, href: withQuery("/admin/listings", { q }, { show: "products" }) },
          ]}
        />
      </div>
      {list.items.length === 0 ? (
        <Empty icon={SearchX} title={q ? `Nothing matches “${q}”` : "Nothing is live"} />
      ) : (
        <ul className="divide-y divide-line">
          {list.items.map((row) => (
            <li key={row.id} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[4.5rem_1fr_auto]">
              <span className="relative size-18 overflow-hidden rounded-control bg-wash">
                <Photo path={row.photos[0]} alt="" kind={row.what} sizes="72px" />
              </span>
              <div>
                <Link href={row.href} className="line-clamp-2 py-0.5 font-bold leading-snug text-ink hover:underline">
                  {row.title}
                </Link>
                <p className="text-[15px]">
                  {row.price}, {people.get(row.owner)?.name ?? "Unknown person"}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {row.kind === "products" ? categoryLabel(row.what ?? "") : row.what}, {row.photos.length ? plural(row.photos.length, "photo") : "no photo"}
                  {row.video && <Badge tone="info">Video</Badge>}
                </p>
              </div>
              <div className="col-start-2 sm:col-start-3">
                <VideoButton kind={row.kind} id={row.id} title={row.title} video={row.video} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/admin/listings", query, { page })} />
    </>
  );
}
