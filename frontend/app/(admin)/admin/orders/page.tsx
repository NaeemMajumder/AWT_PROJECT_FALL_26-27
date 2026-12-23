import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { SearchBox } from "@/components/admin/search-box";
import { Badge, Status } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { changeOrder } from "@/lib/actions/admin";
import { getPeople } from "@/lib/admin";
import { api, apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { dateTime, orderNumber, taka } from "@/lib/format";
import { petsOf } from "@/lib/pets-by-id";
import type { Order, Product } from "@/types/api";

export const metadata: Metadata = { title: "Orders" };

const tabs = [
  ["", "All"],
  ["paid", "To deliver"],
  ["pending", "Not paid"],
  ["completed", "Completed"],
  ["closed", "Closed"],
];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const query = await searchParams;
  const status = one(query, "status");
  const q = one(query, "q").toLowerCase().replace(/^#/, "");
  const [orders, people] = await Promise.all([apiAsUser<Order[]>("/admin/orders"), getPeople()]);

  const found = orders.filter((order) => {
    const buyer = people.get(order.buyer_id);
    return !q || [orderNumber(order.id), buyer?.name, buyer?.phone, buyer?.email].some((value) => value?.toLowerCase().includes(q));
  });
  const inTab = (order: Order, tab: string) => !tab || (tab === "closed" ? ["cancelled", "expired"].includes(order.status) : order.status === tab);
  const list = paginate(
    found.filter((order) => inTab(order, status)),
    one(query, "page"),
    15,
  );

  // The order list has no product names, so they are looked up for this page only
  const ids = [...new Set(list.items.flatMap((order) => order.items.map((item) => item.product_id)).filter((id) => !!id) as string[])];
  const [pets, products] = await Promise.all([
    petsOf(list.items),
    Promise.all(ids.map((id) => api<Product>(`/products/${id}`, { revalidate: 60, tags: ["products"] }).catch(() => null))).then((all) => new Map(all.filter((item) => !!item).map((item) => [item.id, item.name]))),
  ]);

  return (
    <>
      <Heading title="Orders" note="Call the buyer for the address when an order is paid. Mark it completed after the delivery." />
      <SearchBox label="Search orders" placeholder="Order number, name or phone" />
      <div className="mt-4">
        <Tabs label="Order status" active={status} tabs={tabs.map(([value, label]) => ({ value, label, count: found.filter((order) => inTab(order, value)).length, href: withQuery("/admin/orders", { q }, { status: value }) }))} />
      </div>
      {list.items.length === 0 ? (
        <Empty icon={PackageSearch} title={q ? `No order matches “${q}”` : "No orders here"} />
      ) : (
        <ul className="divide-y divide-line">
          {list.items.map((order) => {
            const buyer = people.get(order.buyer_id);
            const cash = order.status === "pending" && order.order_type === "product";
            return (
              <li key={order.id} className="grid gap-x-6 gap-y-3 py-5 md:grid-cols-[1fr_12rem_10rem]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-bold">{orderNumber(order.id)}</h2>
                    <Status of="order" value={order.status} />
                    {order.source === "auction" && <Badge>Auction</Badge>}
                  </div>
                  <ul className="mt-1.5">
                    {order.items.map((item) => (
                      <li key={item.id} className="break-words">
                        {item.pet_id ? (pets.get(item.pet_id)?.title ?? "A pet") : (products.get(item.product_id ?? "") ?? "A product")}
                        {item.quantity > 1 && <span className="font-semibold text-ink"> x {item.quantity}</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-[15px] text-muted">{dateTime(order.created_at)}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink">{buyer?.name ?? "Unknown"}</p>
                  {buyer?.phone ? (
                    <a href={`tel:${buyer.phone}`} className="text-link">
                      {buyer.phone}
                    </a>
                  ) : (
                    <span className="break-all text-[15px] text-muted">{buyer?.email}</span>
                  )}
                </div>
                <div className="flex items-start justify-between gap-3 md:flex-col md:items-end">
                  <p className="text-lg font-bold text-navy">{taka(order.total_amount)}</p>
                  {order.status === "paid" && (
                    <ConfirmButton look="primary" action={changeOrder.bind(null, order.id, "completed")} title="Is it delivered?" question={`${buyer?.name ?? "The buyer"} can write a review after this. It can not be changed back.`} confirmLabel="Yes, completed" cancelLabel="Not yet">
                      Mark completed
                    </ConfirmButton>
                  )}
                  {cash && (
                    <ConfirmButton look="danger" action={changeOrder.bind(null, order.id, "cancelled")} title="Cancel this order?" question="The products go back into the seller's stock. Tell the buyer about it." confirmLabel="Cancel the order" cancelLabel="Keep it">
                      Cancel
                    </ConfirmButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/admin/orders", query, { page })} />
    </>
  );
}
