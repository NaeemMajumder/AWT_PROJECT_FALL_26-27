import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { HandCoins } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Photo } from "@/components/photo";
import { Status } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { dateTime, orderNumber, taka } from "@/lib/format";
import { petsOf } from "@/lib/pets-by-id";
import { requireSeller } from "@/lib/session";
import type { Sale } from "@/types/api";

export const metadata: Metadata = { title: "Sold items" };

export default async function SalesPage({ searchParams }: PageProps<"/seller/sales">) {
  await requireSeller();
  const query = await searchParams;
  const show = one(query, "show");
  const sales = await apiAsUser<Sale[]>("/orders/sales");
  const groups = {
    "": sales,
    open: sales.filter((sale) => ["pending", "paid"].includes(sale.order.status)),
    done: sales.filter((sale) => sale.order.status === "completed"),
    closed: sales.filter((sale) => ["cancelled", "expired"].includes(sale.order.status)),
  };
  const list = paginate(groups[show as keyof typeof groups] ?? sales, one(query, "page"), 12);
  const pets = await petsOf(list.items);

  if (!sales.length) {
    return (
      <>
        <Heading title="Sold items" />
        <Empty icon={HandCoins} title="Nothing sold yet" action={<ButtonLink href="/seller/products/new">Add a product</ButtonLink>}>
          Good photos and a clear name help a lot. Every order shows up here at once.
        </Empty>
      </>
    );
  }

  return (
    <>
      <Heading title="Sold items" note="Our team calls the buyer for the address and tells you when to send it." />
      <nav aria-label="Filter sales" className="mb-3 flex flex-wrap gap-2">
        {[
          ["", "All"],
          ["open", "Open"],
          ["done", "Completed"],
          ["closed", "Cancelled"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={withQuery("/seller/sales", {}, { show: value })}
            aria-current={show === value ? "page" : undefined}
            className={clsx("flex min-h-10 items-center rounded-full border px-4 text-[15px] font-semibold", show === value ? "border-navy bg-navy text-white" : "border-[#b9c3d3] text-ink hover:border-navy")}
          >
            {label} ({groups[value as keyof typeof groups].length})
          </Link>
        ))}
      </nav>
      {list.items.length === 0 && <p className="py-10 text-center text-muted">Nothing here.</p>}
      <ul className="divide-y divide-line">
        {list.items.map((sale) => {
          const pet = pets.get(sale.pet_id ?? "");
          return (
            <li key={sale.id} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-4">
              <span className="relative size-16 overflow-hidden rounded-control bg-wash">
                <Photo path={sale.product?.image_path ?? pet?.photo_path} alt="" kind={sale.product?.category ?? pet?.species?.name} sizes="64px" />
              </span>
              <span>
                <span className="line-clamp-2 font-semibold leading-snug text-ink">{sale.product?.name ?? pet?.title ?? "Pet"}</span>
                <span className="block text-[15px] text-muted">
                  {orderNumber(sale.order.id)}, {dateTime(sale.order.created_at)}
                </span>
                <span className="mt-1.5 block">
                  <Status of="order" value={sale.order.status} />
                </span>
              </span>
              <span className="text-right">
                <span className="block text-lg font-bold text-navy">{taka(Number(sale.unit_price) * sale.quantity)}</span>
                {sale.product_id && (
                  <span className="text-[15px] text-muted">
                    {sale.quantity} at {taka(sale.unit_price)}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/seller/sales", query, { page })} />
    </>
  );
}
