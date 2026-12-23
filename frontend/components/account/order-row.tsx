import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Photo } from "@/components/photo";
import { Status } from "@/components/ui/badge";
import { date, orderNumber, plural, taka } from "@/lib/format";
import type { Order, Pet } from "@/types/api";

export function orderTitle(order: Order, pet?: Pet | null) {
  if (order.order_type === "pet") return pet?.title ?? "Pet";
  const first = order.items[0]?.product?.name ?? "Product";
  return order.items.length > 1 ? `${first} and ${plural(order.items.length - 1, "more item")}` : first;
}

export function OrderRow({ order, pet }: { order: Order; pet?: Pet | null }) {
  const first = order.items[0];
  return (
    <li>
      <Link href={`/account/orders/${order.id}`} className="group grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-4 hover:bg-wash sm:-mx-3 sm:rounded-control sm:px-3">
        <span className="relative size-16 overflow-hidden rounded-control bg-wash">
          <Photo path={order.order_type === "pet" ? pet?.photo_path : first?.product?.image_path} alt="" kind={order.order_type === "pet" ? pet?.species?.name : first?.product?.category} sizes="64px" />
        </span>
        <span>
          <span className="line-clamp-2 font-semibold leading-snug text-ink group-hover:underline">{orderTitle(order, pet)}</span>
          <span className="mt-0.5 block text-[15px] text-muted">
            {orderNumber(order.id)}, {date(order.created_at)}
          </span>
          <span className="mt-1.5 block">
            <Status of="order" value={order.status} />
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span className="text-right text-lg font-bold text-navy">{taka(order.total_amount)}</span>
          <ChevronRight className="size-5 text-muted max-sm:hidden" aria-hidden />
        </span>
      </Link>
    </li>
  );
}
