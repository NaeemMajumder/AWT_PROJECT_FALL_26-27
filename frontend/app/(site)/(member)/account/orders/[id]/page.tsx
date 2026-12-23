import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { notFound } from "next/navigation";
import { Check, CircleCheck } from "lucide-react";
import { PayBox } from "@/components/account/pay-box";
import { ReviewButton } from "@/components/account/review-form";
import { Facts } from "@/components/facts";
import { Photo } from "@/components/photo";
import { Status } from "@/components/ui/badge";
import { Notice } from "@/components/ui/notice";
import { api, ApiError, apiAsUser } from "@/lib/api";
import { getSellerReviews } from "@/lib/catalog";
import { dateTime, orderNumber, taka } from "@/lib/format";
import { petsOf } from "@/lib/pets-by-id";
import { requireUser } from "@/lib/session";
import type { Notification, Order, Payment } from "@/types/api";

export const metadata: Metadata = { title: "Order" };

async function getOrder(id: string) {
  try {
    return await apiAsUser<Order>(`/orders/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) notFound();
    throw error;
  }
}

export default async function OrderPage({ params, searchParams }: PageProps<"/account/orders/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const [user, order] = await Promise.all([requireUser(), getOrder(id)]);
  const [payment, pets, reviews, notifications] = await Promise.all([
    api<Payment>(`/payments/${order.id}`, { auth: true }).catch(() => null),
    petsOf([order]),
    getSellerReviews(order.items[0].seller_id),
    order.order_type === "pet" ? api<Notification[]>("/notifications/my", { auth: true }).catch(() => []) : [],
  ]);

  const mine = order.buyer_id === user.id;
  const pet = pets.get(order.items[0]?.pet_id ?? "");
  const isPet = order.order_type === "pet";
  const closed = order.status === "cancelled" || order.status === "expired";
  const cash = payment?.method === "cash_on_delivery";
  const reviewed = reviews.reviews.some((review) => review.reviewer === user.name && new Date(review.created_at) > new Date(order.created_at));
  // The owner's phone only comes in the notification that says yes
  const phone = isPet ? notifications.find((item) => item.type === "request_accepted" && new Date(item.created_at) >= new Date(new Date(order.created_at).getTime() - 60000))?.message.match(/01\d{9}/)?.[0] : undefined;

  const steps = isPet
    ? ["Seller said yes", "You paid", "Pet handed over"]
    : cash
      ? ["Order placed", "Delivered and paid", "Completed"]
      : ["Order placed", "Paid", "Completed"];
  const at = order.status === "completed" ? 3 : order.status === "paid" ? 2 : 1;

  return (
    <>
      <p className="mb-2">
        <Link href="/account/orders" className="text-link">
          All orders
        </Link>
      </p>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="page-title">Order {orderNumber(order.id)}</h1>
        <Status of="order" value={order.status} />
      </header>
      <p className="mt-1 text-muted">Placed {dateTime(order.created_at)}</p>

      {mine && query.paid === "1" && order.status === "paid" ? (
        <div className="mt-6 flex items-start gap-4 rounded-panel bg-good-soft p-5 text-ink">
          <CircleCheck className="size-9 shrink-0 text-good" strokeWidth={1.8} aria-hidden />
          <div>
            <h2 className="text-lg font-bold">Payment received</h2>
            <p className="mt-0.5">
              {isPet ? (phone ? <>Call the seller on <a className="font-bold underline" href={`tel:${phone}`}>{phone}</a> and agree on when to pick up your pet.</> : "The seller's phone number is in your notifications. Call them and agree on when to pick up your pet.") : "The seller is getting it ready."}
            </p>
          </div>
        </div>
      ) : mine && query.new === "1" && order.status === "pending" ? (
        <div className="mt-6 flex items-start gap-4 rounded-panel bg-good-soft p-5 text-ink">
          <CircleCheck className="size-9 shrink-0 text-good" strokeWidth={1.8} aria-hidden />
          <div>
            <h2 className="text-lg font-bold">Thank you, your order is placed</h2>
            <p className="mt-0.5">{cash ? "We call you to take the address. Keep the cash ready when it arrives." : "One step left: pay for it here and the seller gets it ready."}</p>
          </div>
        </div>
      ) : null}

      {closed ? (
        <Notice tone={order.status === "expired" ? "bad" : "info"} className="mt-6" title={order.status === "expired" ? "The time to pay is over" : "This order was cancelled"}>
          {order.status === "expired" ? "The pet went back on sale. You can ask for it again if it is still there." : "You were not charged."}
        </Notice>
      ) : (
        <ol className="mt-8 grid grid-cols-3" aria-label="Progress">
          {steps.map((step, index) => {
            const done = index < at;
            return (
              <li key={step} className="relative text-center" aria-current={index === at - 1 ? "step" : undefined}>
                {index > 0 && <span className={clsx("absolute left-[calc(-50%+1.125rem)] right-[calc(50%+1.125rem)] top-3.5 h-0.5 -translate-y-1/2", done ? "bg-good" : "bg-line")} aria-hidden />}
                <span className={clsx("relative mx-auto grid size-7 place-items-center rounded-full text-sm font-bold", done ? "bg-good text-white" : "border-2 border-line bg-white text-muted")}>
                  {done ? <Check className="size-4.5" strokeWidth={3} aria-hidden /> : index + 1}
                </span>
                <span className={clsx("mt-2 block px-1 text-[15px] leading-tight", done ? "font-semibold text-ink" : "text-muted")}>{step}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-8 grid gap-x-10 gap-y-8 xl:grid-cols-[1fr_320px]">
        <div className="order-2 xl:order-1">
          <h2 className="text-lg font-bold">{isPet ? "Your pet" : "Items"}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {order.items.map((item) => {
              const href = item.product_id ? `/shop/${item.product_id}` : `/pets/${item.pet_id}`;
              const name = item.product?.name ?? pet?.title ?? "Pet";
              return (
                <li key={item.id} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-3.5">
                  <span className="relative size-16 overflow-hidden rounded-control bg-wash">
                    <Photo path={item.product?.image_path ?? pet?.photo_path} alt="" kind={item.product?.category ?? pet?.species?.name} sizes="64px" />
                  </span>
                  <span>
                    <Link href={href} className="line-clamp-2 py-0.5 font-semibold leading-snug text-ink hover:underline">
                      {name}
                    </Link>
                    <span className="text-[15px] text-muted">{item.product_id ? `${item.quantity} at ${taka(item.unit_price)}` : pet ? `${pet.breed}, ${pet.area}, ${pet.district}` : ""}</span>
                  </span>
                  <span className="font-bold text-ink">{taka(Number(item.unit_price) * item.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex items-baseline justify-between">
            <span className="font-bold text-ink">Total</span>
            <span className="text-2xl font-bold text-navy">{taka(order.total_amount)}</span>
          </p>
          {mine && (order.status === "paid" || order.status === "completed") && !reviewed && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-wash p-5">
              <p className="max-w-sm">
                <span className="block font-bold text-ink">Happy with the seller?</span>
                Your review helps the next buyer.
              </p>
              <ReviewButton target={{ order_id: order.id }} who="the seller" />
            </div>
          )}
        </div>

        <div className="order-1 space-y-6 xl:order-2">
          {mine && order.status === "pending" && payment && <PayBox orderId={order.id} amount={order.total_amount} method={payment.method} payBy={order.pay_by} isPet={isPet} />}
          {phone && mine && !closed && (
            <Notice title="Seller's phone">
              <a href={`tel:${phone}`} className="text-lg font-bold text-navy underline underline-offset-4">
                {phone}
              </a>
            </Notice>
          )}
          {payment && !(mine && order.status === "pending") && (
            <div>
              <h2 className="mb-2 text-lg font-bold">Payment</h2>
              <Facts
                items={[
                  ["How", cash ? "Cash on delivery" : "Online"],
                  ["Status", { pending: "Not paid yet", paid: "Paid", failed: "Not paid" }[payment.status]],
                  ...(payment.paid_at ? ([["When", dateTime(payment.paid_at)]] as [string, string][]) : []),
                  ...(payment.transaction_ref ? ([["Reference", payment.transaction_ref]] as [string, string][]) : []),
                ]}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
