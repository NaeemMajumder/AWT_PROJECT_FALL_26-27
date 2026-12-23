import type { Metadata } from "next";
import Link from "next/link";
import { CalendarHeart, ChevronRight, Package, PawPrint, Send, type LucideIcon } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { OrderRow } from "@/components/account/order-row";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { api, apiAsUser } from "@/lib/api";
import { clock, dayName, plural, taka } from "@/lib/format";
import { petsOf } from "@/lib/pets-by-id";
import { getSellerProfile, getVetProfile, requireUser } from "@/lib/session";
import { dhakaNow } from "@/lib/slots";
import type { Consultation, MyBid, Order, Pet, PetRequest, ReceivedRequest } from "@/types/api";

export const metadata: Metadata = { title: "Your account" };

/** First what is waiting for this person, with the button that solves it. The rest comes after. */
export default async function AccountPage() {
  const user = await requireUser();
  const [orders, requests, visits, pets, bids, seller, vet] = await Promise.all([
    apiAsUser<Order[]>("/orders/my"),
    api<PetRequest[]>("/pet-requests/my", { auth: true }).catch(() => []),
    api<Consultation[]>("/consultations/my", { auth: true }).catch(() => []),
    api<Pet[]>("/pets/my", { auth: true }).catch(() => []),
    api<MyBid[]>("/auctions/my-bids", { auth: true }).catch(() => []),
    getSellerProfile(),
    getVetProfile(),
  ]);
  const received = (
    await Promise.all(pets.filter((pet) => pet.status === "available").map((pet) => api<ReceivedRequest[]>(`/pet-requests/pet/${pet.id}`, { auth: true }).catch(() => [])))
  ).flat();
  const waiting = received.filter((item) => item.status === "pending").length;
  const unpaid = orders.filter((order) => order.status === "pending" && order.order_type === "pet");
  const behind = bids.filter((bid) => bid.auction_status === "live" && !bid.is_highest && bid.edits_left > 0);
  const today = dhakaNow().date;
  const nextVisit = visits.filter((visit) => visit.status === "confirmed" && visit.date >= today).sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time))[0];
  const recent = orders.slice(0, 3);
  const orderPets = await petsOf([...unpaid, ...recent]);
  const quiet = !unpaid.length && !waiting && !behind.length && !nextVisit;

  return (
    <>
      <Heading title={`Hello, ${user.name.replace(/^Dr\.?\s+/, "").split(" ")[0]}`} />
      <div className="space-y-3">
        {unpaid.map((order) => (
          <Notice key={order.id} tone="wait" title={`Pay ${taka(order.total_amount)} for ${orderPets.get(order.items[0]?.pet_id ?? "")?.title ?? "your pet"}`} action={<ButtonLink href={`/account/orders/${order.id}`} look="sun" size="sm">Go to payment</ButtonLink>}>
            It is kept for you for 24 hours only.
          </Notice>
        ))}
        {waiting > 0 && (
          <Notice title={`${plural(waiting, "person", "people")} asked for your ${pets.length > 1 ? "pets" : "pet"}`} action={<ButtonLink href="/account/pets" size="sm">Read and answer</ButtonLink>} />
        )}
        {behind.map((bid) => (
          <Notice key={bid.id} tone="wait" title={`Someone bid more on ${bid.pet_title}`} action={<ButtonLink href={`/auctions/${bid.auction_id}`} look="sun" size="sm">Raise your bid</ButtonLink>} />
        ))}
        {nextVisit && (
          <Notice title={`Vet ${nextVisit.mode === "online" ? "call" : "visit"} on ${dayName(nextVisit.date)} at ${clock(nextVisit.start_time)}`} action={<ButtonLink href="/account/bookings" size="sm" look="outline">See the booking</ButtonLink>}>
            For {nextVisit.pet_name}
          </Notice>
        )}
        {quiet && <p>Nothing needs you right now.</p>}
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        <Tile href="/account/orders" icon={Package} title="Orders" note={orders.length ? plural(orders.length, "order") : "None yet"} />
        <Tile href="/account/requests" icon={Send} title="Pet requests" note={requests.length ? plural(requests.filter((item) => item.status === "pending").length, "waiting", "waiting") : "None yet"} />
        <Tile href="/account/bookings" icon={CalendarHeart} title="Vet bookings" note={visits.length ? plural(visits.length, "booking") : "None yet"} />
        <Tile href="/account/pets" icon={PawPrint} title="My pet listings" note={pets.length ? plural(pets.length, "listing") : "None yet"} />
      </ul>

      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title">Latest orders</h2>
          <ul className="mt-2 divide-y divide-line">
            {recent.map((order) => (
              <OrderRow key={order.id} order={order} pet={orderPets.get(order.items[0]?.pet_id ?? "")} />
            ))}
          </ul>
        </section>
      )}

      {user.role !== "admin" && (!seller || !vet) && (
        <section className="mt-12 rounded-panel bg-wash p-6">
          <h2 className="text-lg font-bold">Do more with Pet Bazaar</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {!seller && (
              <div>
                <p className="font-semibold text-ink">Sell pets and supplies</p>
                <p className="mt-0.5 text-[15px]">Open a shop after a short check.</p>
                <Link href="/apply/seller" className="text-link mt-1.5 inline-block">
                  Become a seller
                </Link>
              </div>
            )}
            {!vet && (
              <div>
                <p className="font-semibold text-ink">Are you a vet?</p>
                <p className="mt-0.5 text-[15px]">Take bookings online or at your chamber.</p>
                <Link href="/apply/vet" className="text-link mt-1.5 inline-block">
                  Join as a vet
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}

function Tile({ href, icon: Icon, title, note }: { href: string; icon: LucideIcon; title: string; note: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-4 rounded-control border border-line p-4 transition-colors hover:border-navy hover:bg-navy-soft">
        <Icon className="size-7 shrink-0 text-navy" strokeWidth={1.6} aria-hidden />
        <span className="flex-1">
          <span className="block font-bold text-ink">{title}</span>
          <span className="block text-[15px] text-muted">{note}</span>
        </span>
        <ChevronRight className="size-5 text-muted" aria-hidden />
      </Link>
    </li>
  );
}
