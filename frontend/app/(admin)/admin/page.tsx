import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, CircleCheck } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { DayBars } from "@/components/day-bars";
import { Stat, Stats } from "@/components/stat";
import { getPeople, getSummary, waitingFor } from "@/lib/admin";
import { apiAsUser } from "@/lib/api";
import { perDay } from "@/lib/days";
import { dayName, plural, taka, todayInDhaka } from "@/lib/format";
import type { Order } from "@/types/api";

export const metadata: Metadata = { title: "Today" };

export default async function AdminPage() {
  const [summary, orders, people] = await Promise.all([getSummary(), apiAsUser<Order[]>("/admin/orders"), getPeople()]);
  const toSend = orders.filter((order) => order.status === "paid").length;
  const paid = orders.filter((order) => ["paid", "completed"].includes(order.status));
  const waiting = [
    { count: summary.pending_pet_listings, text: plural(summary.pending_pet_listings, "pet listing"), href: "/admin/approvals?tab=pets" },
    { count: summary.pending_seller_applications, text: plural(summary.pending_seller_applications, "seller application"), href: "/admin/approvals?tab=sellers" },
    { count: summary.pending_vet_applications, text: plural(summary.pending_vet_applications, "vet application"), href: "/admin/approvals?tab=vets" },
    { count: summary.auction_requests, text: plural(summary.auction_requests, "auction request"), href: "/admin/approvals?tab=auctions" },
    { count: toSend, text: plural(toSend, "paid order") + " to deliver", href: "/admin/orders?status=paid" },
  ].filter((item) => item.count > 0);

  return (
    <>
      <Heading title={dayName(todayInDhaka())} note={waiting.length ? "These are waiting for you. The oldest comes first inside each list." : undefined} />
      {waiting.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line">
          {waiting.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="flex min-h-14 items-center gap-3 px-5 font-semibold text-ink hover:bg-navy-soft">
                <span className="flex-1">{item.text}</span>
                <span className="text-[15px] text-teal max-sm:sr-only">Open</span>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-3 rounded-control bg-good-soft p-4 font-semibold text-good">
          <CircleCheck className="size-5" aria-hidden />
          Everything is done. {waitingFor(summary) === 0 && "Nobody is waiting for you."}
        </p>
      )}

      <div className="mt-8">
        <Stats>
          <Stat label="People" value={summary.total_users} href="/admin/users" />
          <Stat label="Auctions live" value={summary.live_auctions} href="/auctions" />
          <Stat label="Vet visits today" value={summary.today_consultations} />
          <Stat label="Unpaid orders" value={summary.unpaid_orders} href="/admin/orders?status=pending" />
        </Stats>
      </div>

      <section className="mt-10">
        <h2 className="section-title">Paid orders, last 14 days</h2>
        <p className="mt-1 text-muted">
          {taka(paid.reduce((sum, order) => sum + Number(order.total_amount), 0))} since the start, from {plural(new Set(paid.map((order) => order.buyer_id).filter((id) => people.has(id))).size, "buyer")}
        </p>
        <div className="mt-4">
          <DayBars data={perDay(paid.map((order) => ({ at: order.created_at, value: Number(order.total_amount) })), 14)} name="in paid orders" money />
        </div>
      </section>
    </>
  );
}
