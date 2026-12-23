import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { PetCard } from "@/components/cards/pet-card";
import { Facts } from "@/components/facts";
import { RequestPanel } from "@/components/pets/request-panel";
import { Photo } from "@/components/photo";
import { ReviewList } from "@/components/reviews";
import { Badge, Status } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Rating } from "@/components/ui/stars";
import { api } from "@/lib/api";
import { getAuctions, getPet, getPets, getSellerReviews } from "@/lib/catalog";
import { age, date, many, photo, taka } from "@/lib/format";
import { getUser } from "@/lib/session";
import type { PetRequest } from "@/types/api";

export async function generateMetadata({ params }: PageProps<"/pets/[id]">): Promise<Metadata> {
  const pet = await getPet((await params).id);
  if (!pet) return { title: "Pet not found" };
  const image = photo(pet.photo_path);
  return {
    title: pet.title,
    description: `${pet.breed}, ${age(pet.birth_date)}, ${pet.area}, ${pet.district}. ${pet.listing_type === "adoption" ? "Free to adopt" : taka(pet.price)}.`,
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default async function PetPage({ params }: PageProps<"/pets/[id]">) {
  const pet = await getPet((await params).id);
  if (!pet) notFound();

  const user = await getUser();
  const mine = user?.id === pet.owner_id;
  // Listings that were never approved are only for their owner and the admin
  if (["pending_review", "rejected", "withdrawn"].includes(pet.status) && !mine && user?.role !== "admin") notFound();

  const [all, reviews, requests, auctions] = await Promise.all([
    getPets(),
    getSellerReviews(pet.owner_id),
    user && !mine ? api<PetRequest[]>("/pet-requests/my", { auth: true }).catch(() => []) : [],
    pet.status === "in_auction" ? getAuctions() : [],
  ]);

  const adoption = pet.listing_type === "adoption";
  const kind = pet.species?.name ?? "Pet";
  const request = requests.find((item) => item.pet_id === pet.id && ["pending", "accepted"].includes(item.status));
  const auction = auctions.find((item) => item.pet.id === pet.id);
  const similar = all
    .filter((other) => other.id !== pet.id && other.species_id === pet.species_id)
    .sort((a, b) => Number(b.listing_type === pet.listing_type) - Number(a.listing_type === pet.listing_type) || Number(b.district === pet.district) - Number(a.district === pet.district))
    .slice(0, 4);
  const canAsk = pet.status === "available" && !mine && !request;

  const next = mine ? (
    <Notice
      title={<>This is your listing. It is {({ available: "live", pending_review: "being checked", reserved: "reserved", sold: "sold", adopted: "adopted", in_auction: "in an auction", rejected: "not approved", withdrawn: "taken down" } as const)[pet.status]}.</>}
      action={
        <ButtonLink href={`/account/pets/${pet.id}`} size="sm">
          See requests and edit
        </ButtonLink>
      }
    />
  ) : request ? (
    <Notice
      tone={request.status === "accepted" ? "good" : "wait"}
      title={request.status === "accepted" ? "The owner said yes to you" : "You asked for this pet"}
      action={
        <ButtonLink href={request.status === "accepted" && !adoption ? "/account/orders" : "/account/requests"} size="sm">
          {request.status === "accepted" && !adoption ? "Go to payment" : "See my request"}
        </ButtonLink>
      }
    >
      {request.status === "pending" && "We tell you as soon as the owner answers."}
    </Notice>
  ) : pet.status === "in_auction" ? (
    <Notice
      title="This pet is in an auction"
      action={
        <ButtonLink href={auction ? `/auctions/${auction.id}` : "/auctions"} size="sm">
          Go to the auction
        </ButtonLink>
      }
    />
  ) : pet.status !== "available" ? (
    <Notice
      tone="wait"
      title={{ reserved: "Someone else is paying for this pet", sold: "This pet has been sold", adopted: "This pet has found a home" }[pet.status as "reserved" | "sold" | "adopted"] ?? "This pet is not available"}
      action={
        <ButtonLink href={`/pets?species=${kind.toLowerCase()}`} size="sm">
          See other {many(kind)}
        </ButtonLink>
      }
    >
      {pet.status === "reserved" && "If they do not pay within 24 hours, it comes back."}
    </Notice>
  ) : null;

  return (
    <div className="shell">
      <Breadcrumbs items={[{ href: "/pets", label: "Pets" }, { href: `/pets?species=${kind.toLowerCase()}`, label: many(kind).replace(/^./, (c) => c.toUpperCase()) }]} current={pet.title} />

      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <ViewTransition name={`pet-${pet.id}`} share="photo" default="none">
            <div className="relative aspect-square overflow-hidden rounded-panel bg-wash sm:aspect-[4/3] lg:aspect-square">
              <Photo path={pet.photo_path} alt={pet.title} kind={kind} sizes="(min-width: 1024px) 660px, 100vw" priority />
            </div>
          </ViewTransition>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap gap-2">
            {pet.status !== "available" && <Status of="pet" value={pet.status} />}
            {pet.is_rescue && <Badge tone="info">Rescued</Badge>}
            {pet.vaccinated && <Badge tone="good">Vaccinated</Badge>}
          </div>
          <h1 className="mt-2 text-[2rem] font-bold leading-tight tracking-tight">{pet.title}</h1>
          <p className="mt-2 text-3xl font-bold text-navy">{adoption ? "Free to adopt" : taka(pet.price)}</p>

          <div className="mt-5">
            <Facts
              items={[
                ["Breed", pet.breed],
                ["Age", `${age(pet.birth_date)}, born ${date(pet.birth_date)}`],
                ["Gender", { male: "Male", female: "Female", unknown: "Not known" }[pet.gender]],
                ["Vaccine", pet.vaccinated ? "Given. Ask to see the card." : "Not given"],
                ["Place", `${pet.area}, ${pet.district}`],
                ["Listed", date(pet.created_at)],
              ]}
            />
          </div>

          <div className="mt-5 flex items-start gap-3">
            {adoption ? <ShieldCheck className="mt-0.5 size-6 shrink-0 text-teal" aria-hidden /> : <BadgeCheck className="mt-0.5 size-6 shrink-0 text-teal" aria-hidden />}
            <p>
              <span className="font-semibold text-ink">{adoption ? "Checked by our team" : "Approved seller"}</span>
              <br />
              {adoption ? "We looked at this listing before it went live." : reviews.total ? <Rating average={reviews.average_rating} total={reviews.total} /> : "We checked who they are before they could sell."}
            </p>
          </div>

          <div className="mt-6 max-md:hidden">
            {next ?? (
              <>
                <RequestPanel petId={pet.id} adoption={adoption} loggedIn={!!user} />
                <p className="mt-3 text-center text-[15px] text-muted">{adoption ? "The owner picks from the people who ask" : "You pay nothing until the seller says yes"}</p>
              </>
            )}
          </div>
          {next && <div className="mt-6 md:hidden">{next}</div>}
        </div>
      </div>

      <div className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-[1.15fr_1fr]">
        <ReviewList reviews={reviews} title={adoption ? "Reviews of the owner" : "Reviews of the seller"} />
        <section>
          <h2 className="section-title">Before you take a pet home</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-teal">
            <li>Meet the pet and the owner in the daytime, at their home if you can.</li>
            {pet.vaccinated && <li>Ask for the vaccine card and check the dates on it.</li>}
            <li>Eyes and nose should be clean, and the pet should eat and move normally.</li>
            <li>Never send money outside this site. We can not help you get it back.</li>
          </ul>
          <p className="mt-4">
            <Link href="/vets" className="text-link">
              Book a vet for the first check
            </Link>
          </p>
        </section>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title mb-6">More {many(kind)}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {similar.map((other) => (
              <PetCard key={other.id} pet={other} />
            ))}
          </div>
        </section>
      )}

      {canAsk && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
          <p className="shrink-0 text-lg font-bold leading-tight text-navy">{adoption ? "Free" : taka(pet.price)}</p>
          <RequestPanel petId={pet.id} adoption={adoption} loggedIn={!!user} bar />
        </div>
      )}
    </div>
  );
}
