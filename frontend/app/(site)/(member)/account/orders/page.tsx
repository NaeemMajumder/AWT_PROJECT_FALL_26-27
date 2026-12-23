import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { Package } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { OrderRow } from "@/components/account/order-row";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { petsOf } from "@/lib/pets-by-id";
import type { Order } from "@/types/api";

export const metadata: Metadata = { title: "Orders" };

const tabs = [
  { value: "", label: "All" },
  { value: "pending", label: "Not paid" },
  { value: "paid", label: "Paid" },
  { value: "completed", label: "Completed" },
  { value: "closed", label: "Cancelled" },
];

export default async function OrdersPage({ searchParams }: PageProps<"/account/orders">) {
  const query = await searchParams;
  const show = one(query, "show");
  const orders = await apiAsUser<Order[]>("/orders/my");
  const matching = orders.filter((order) => !show || (show === "closed" ? ["cancelled", "expired"].includes(order.status) : order.status === show));
  const list = paginate(matching, one(query, "page"), 10);
  const pets = await petsOf(list.items);

  return (
    <>
      <Heading title="Orders" />
      {orders.length === 0 ? (
        <Empty
          icon={Package}
          title="No orders yet"
          action={
            <>
              <ButtonLink href="/shop">Go to the shop</ButtonLink>
              <ButtonLink href="/pets" look="outline">
                See pets
              </ButtonLink>
            </>
          }
        >
          Things you buy from the shop, and pets a seller has said yes to, show up here.
        </Empty>
      ) : (
        <>
          <nav aria-label="Filter orders" className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {tabs.map((tab) => (
              <Link
                key={tab.value}
                href={withQuery("/account/orders", {}, { show: tab.value })}
                aria-current={show === tab.value ? "page" : undefined}
                className={clsx("flex min-h-10 shrink-0 items-center rounded-full border px-4 text-[15px] font-semibold", show === tab.value ? "border-navy bg-navy text-white" : "border-[#b9c3d3] text-ink hover:border-navy")}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
          {list.items.length ? (
            <ul className="divide-y divide-line">
              {list.items.map((order) => (
                <OrderRow key={order.id} order={order} pet={pets.get(order.items[0]?.pet_id ?? "")} />
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-muted">Nothing here.</p>
          )}
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/orders", query, { page })} />
        </>
      )}
    </>
  );
}
