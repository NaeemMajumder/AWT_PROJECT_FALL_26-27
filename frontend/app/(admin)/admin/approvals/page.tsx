import type { Metadata } from "next";
import { CircleCheck, FileText, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Heading } from "@/components/account/heading";
import { ApproveAuction } from "@/components/admin/approve-auction";
import { RejectButton } from "@/components/admin/reject-button";
import { VideoButton } from "@/components/admin/video-button";
import { Facts } from "@/components/facts";
import { Gallery } from "@/components/gallery/gallery";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { reviewAuction, reviewPerson, reviewPet } from "@/lib/actions/admin";
import { getPeople, getSummary } from "@/lib/admin";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { age, ageInWeeks, chamber, photo, photosOf, plural, taka, timeAgo } from "@/lib/format";
import type { AuctionRequest, Pet, SellerProfile, User, VetProfile } from "@/types/api";

export const metadata: Metadata = { title: "Approvals" };

type Tab = "pets" | "sellers" | "vets" | "auctions";

export default async function ApprovalsPage({ searchParams }: PageProps<"/admin/approvals">) {
  const query = await searchParams;
  const summary = await getSummary();
  const counts: Record<Tab, number> = {
    pets: summary.pending_pet_listings,
    sellers: summary.pending_seller_applications,
    vets: summary.pending_vet_applications,
    auctions: summary.auction_requests,
  };
  const names: Record<Tab, string> = { pets: "Pets", sellers: "Sellers", vets: "Vets", auctions: "Auctions" };
  const keys = Object.keys(names) as Tab[];
  // Opens on the first list that has something to do
  const tab = keys.find((key) => key === one(query, "tab")) ?? keys.find((key) => counts[key] > 0) ?? "pets";
  const List = { pets: Pets, sellers: Sellers, vets: Vets, auctions: Auctions }[tab];

  return (
    <>
      <Heading title="Approvals" />
      <Tabs label="What to check" active={tab} tabs={keys.map((key) => ({ value: key, label: names[key], count: counts[key], href: `/admin/approvals?tab=${key}` }))} />
      <List page={one(query, "page")} href={(page) => withQuery("/admin/approvals", { tab }, { page })} />
    </>
  );
}

interface ListProps {
  page: string;
  href: (page: number) => string;
}

function Done({ what }: { what: string }) {
  return (
    <Empty icon={CircleCheck} title={`No ${what} to check`}>
      New ones show up here by themselves.
    </Empty>
  );
}

function Item({ picture, title, note, children, actions }: { picture?: ReactNode; title: ReactNode; note: ReactNode; children: ReactNode; actions: ReactNode }) {
  return (
    <li className="py-6 first:pt-2">
      <article className={picture ? "grid gap-x-6 gap-y-4 sm:grid-cols-[180px_1fr]" : undefined}>
        {picture}
        <div>
          <h2 className="text-xl font-bold leading-snug">{title}</h2>
          <p className="mt-0.5 text-[15px] text-muted">{note}</p>
          <div className="mt-3">{children}</div>
          <div className="mt-4 flex flex-wrap gap-2.5">{actions}</div>
        </div>
      </article>
    </li>
  );
}

function Contact({ user }: { user?: User | VetProfile["user"] }) {
  if (!user) return <>Unknown person</>;
  return (
    <>
      {user.name}
      {user.phone && (
        <>
          ,{" "}
          <a href={`tel:${user.phone}`} className="text-link">
            {user.phone}
          </a>
        </>
      )}
      <span className="block break-all text-[15px] font-normal text-muted">{user.email}</span>
    </>
  );
}

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  const Icon = ok ? CircleCheck : TriangleAlert;
  return (
    <span className={`flex items-start gap-2 ${ok ? "text-good" : "font-semibold text-bad"}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      {children}
    </span>
  );
}

async function Pets({ page, href }: ListProps) {
  const [pets, people] = await Promise.all([apiAsUser<Pet[]>("/pets/pending"), getPeople()]);
  const list = paginate(pets, page, 8);
  if (!pets.length) return <Done what="pets" />;
  return (
    <>
      <ul className="divide-y divide-line">
        {list.items.map((pet) => {
          const kind = pet.species;
          const weeks = ageInWeeks(pet.birth_date);
          const photos = photosOf(pet);
          return (
            <Item
              key={pet.id}
              picture={
                <div className="w-full max-w-60">
                  <Gallery small photos={photos} video={pet.video_url} title={pet.title} kind={kind?.name} sizes="240px" shape="aspect-square" />
                </div>
              }
              title={pet.title}
              note={`Sent ${timeAgo(pet.created_at)}`}
              actions={
                <>
                  <ConfirmButton look="primary" size="md" action={reviewPet.bind(null, pet.id, true)}>
                    Approve
                  </ConfirmButton>
                  <ConfirmButton look="danger" size="md" action={reviewPet.bind(null, pet.id, false)} title="Do not approve this pet?" question={`${pet.title} will not show on the site. The owner has to make a new listing, so call them first if it is a small mistake.`} confirmLabel="Do not approve">
                    Do not approve
                  </ConfirmButton>
                  <VideoButton size="md" kind="pets" id={pet.id} title={pet.title} video={pet.video_url} />
                </>
              }
            >
              <Facts
                items={[
                  ["Price", pet.listing_type === "adoption" ? "Free, for adoption" : taka(pet.price)],
                  ["Kind", `${kind?.name}, ${pet.breed}`],
                  ["Place", `${pet.area}, ${pet.district}`],
                  ["Owner", <Contact key="owner" user={people.get(pet.owner_id)} />],
                ]}
              />
              <div className="mt-3 space-y-1">
                {kind && (
                  <Check ok={weeks >= kind.min_age_weeks}>
                    {age(pet.birth_date)} old, the rule is {plural(kind.min_age_weeks, "week")} or more
                  </Check>
                )}
                <Check ok={pet.vaccinated || !kind?.vaccination_required}>
                  {pet.vaccinated ? "The owner says it is vaccinated" : kind?.vaccination_required ? "Not vaccinated, but the rule says it must be" : "Not vaccinated, and it does not have to be"}
                </Check>
                <Check ok={photos.length > 0}>{photos.length ? `Has ${plural(photos.length, "photo")}${pet.video_url ? " and a video" : ""}` : "No photo"}</Check>
              </div>
            </Item>
          );
        })}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={href} />
    </>
  );
}

async function Sellers({ page, href }: ListProps) {
  const sellers = await apiAsUser<SellerProfile[]>("/admin/sellers?status=pending");
  const list = paginate(sellers, page, 10);
  if (!sellers.length) return <Done what="sellers" />;
  return (
    <>
      <ul className="divide-y divide-line">
        {list.items.map((seller) => (
          <Item
            key={seller.id}
            title={seller.shop_name}
            note={`Applied ${timeAgo(seller.created_at)}`}
            actions={
              <>
                <ConfirmButton look="primary" size="md" action={reviewPerson.bind(null, "sellers", seller.id, true, "")} title={`Approve ${seller.shop_name}?`} question="They can sell pets, add products and ask for auctions right away." confirmLabel="Approve">
                  Approve
                </ConfirmButton>
                <RejectButton kind="sellers" id={seller.id} name={seller.shop_name} />
              </>
            }
          >
            <Facts
              items={[
                ["Sells as", seller.seller_type === "shop" ? "A shop" : "A person"],
                ["Person", <Contact key="person" user={seller.user} />],
                // The API keeps the paper out of this answer for now, so its row only shows when it is there
                ...(seller.document_path
                  ? ([
                      [
                        "Paper",
                        <a key="paper" href={photo(seller.document_path)!} target="_blank" rel="noreferrer" className="text-link inline-flex items-center gap-1.5">
                          <FileText className="size-5" aria-hidden />
                          Open the document
                        </a>,
                      ],
                    ] as [string, ReactNode][])
                  : []),
              ]}
            />
          </Item>
        ))}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={href} />
    </>
  );
}

async function Vets({ page, href }: ListProps) {
  const vets = await apiAsUser<VetProfile[]>("/admin/vets?status=pending");
  const list = paginate(vets, page, 10);
  if (!vets.length) return <Done what="vets" />;
  return (
    <>
      <ul className="divide-y divide-line">
        {list.items.map((vet) => (
          <Item
            key={vet.id}
            title={vet.user?.name ?? "Vet"}
            note={`Applied ${timeAgo(vet.created_at)}`}
            actions={
              <>
                <ConfirmButton look="primary" size="md" action={reviewPerson.bind(null, "vets", vet.id, true, "")} title={`Approve ${vet.user?.name}?`} question={`Check number ${vet.registration_no} in the BVC list first. After this, people can book and pay this vet.`} confirmLabel="Approve">
                  Approve
                </ConfirmButton>
                <RejectButton kind="vets" id={vet.id} name={vet.user?.name ?? "this vet"} />
              </>
            }
          >
            <Facts
              items={[
                ["BVC number", <span key="bvc" className="select-all">{vet.registration_no}</span>],
                ["Treats", vet.specialisation],
                ["Chamber", chamber(vet)],
                ["Fee", Number(vet.fee) ? taka(vet.fee) : "Free"],
                ["Person", <Contact key="person" user={vet.user} />],
              ]}
            />
          </Item>
        ))}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={href} />
    </>
  );
}

async function Auctions({ page, href }: ListProps) {
  const [auctions, people] = await Promise.all([apiAsUser<AuctionRequest[]>("/auctions/requests"), getPeople()]);
  const list = paginate(auctions, page, 10);
  if (!auctions.length) return <Done what="auctions" />;
  return (
    <>
      <ul className="divide-y divide-line">
        {list.items.map((auction) => (
          <Item
            key={auction.id}
            picture={
              <span className="relative block aspect-square w-full max-w-60 overflow-hidden rounded-photo bg-wash">
                <Photo path={auction.pet.photo_path} alt={auction.pet.title} kind={auction.pet.species?.name} sizes="240px" />
              </span>
            }
            title={auction.pet.title}
            note={`Asked ${timeAgo(auction.created_at)}`}
            actions={
              <>
                <ApproveAuction id={auction.id} title={auction.pet.title} hours={Number(auction.duration_hours)} />
                <ConfirmButton look="danger" size="md" action={reviewAuction.bind(null, auction.id, false, "")} title="Do not approve this auction?" question="The pet stays on normal sale. The seller can ask again." confirmLabel="Do not approve">
                  Do not approve
                </ConfirmButton>
              </>
            }
          >
            <Facts
              items={[
                ["Starts at", taka(auction.start_price)],
                ["Normal price", taka(auction.pet.price)],
                ["Runs for", plural(Number(auction.duration_hours), "hour")],
                ["Seller", <Contact key="seller" user={people.get(auction.pet.owner_id)} />],
              ]}
            />
            {auction.pet.status !== "available" && (
              <p className="mt-3">
                <Badge tone="bad">This pet is not free any more</Badge>
              </p>
            )}
          </Item>
        ))}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={href} />
    </>
  );
}
