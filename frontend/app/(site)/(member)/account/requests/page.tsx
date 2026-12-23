import type { Metadata } from "next";
import Link from "next/link";
import { Send } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Photo } from "@/components/photo";
import { Status } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { cancelRequest } from "@/lib/actions/requests";
import { api, apiAsUser } from "@/lib/api";
import { getSpecies, one, paginate, withQuery } from "@/lib/catalog";
import { taka, timeAgo } from "@/lib/format";
import type { Notification, Order, PetRequest } from "@/types/api";

export const metadata: Metadata = { title: "Pet requests" };

export default async function RequestsPage({ searchParams }: PageProps<"/account/requests">) {
  const query = await searchParams;
  const [requests, orders, notifications, species] = await Promise.all([
    apiAsUser<PetRequest[]>("/pet-requests/my"),
    api<Order[]>("/orders/my?type=pet", { auth: true }).catch(() => []),
    api<Notification[]>("/notifications/my", { auth: true }).catch(() => []),
    getSpecies(),
  ]);
  const list = paginate(requests, one(query, "page"), 10);

  return (
    <>
      <Heading title="Pet requests" note={requests.length > 0 && "Pets you asked for. The owner answers each one."} />
      {requests.length === 0 ? (
        <Empty
          icon={Send}
          title="You have not asked for a pet"
          action={
            <>
              <ButtonLink href="/pets?for=buy">Pets for sale</ButtonLink>
              <ButtonLink href="/pets?for=adopt" look="outline">
                Pets to adopt
              </ButtonLink>
            </>
          }
        >
          Found one you like? Open it and press “Ask to buy” or “Ask to adopt”.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {list.items.map((request) => {
            const order = orders.find((item) => item.source_id === request.id);
            const adoption = request.type === "adoption";
            const phone =
              request.status === "accepted" && request.decided_at
                ? notifications
                    .filter((item) => item.type === "request_accepted")
                    .find((item) => Math.abs(new Date(item.created_at).getTime() - new Date(request.decided_at!).getTime()) < 60000)
                    ?.message.match(/01\d{9}/)?.[0]
                : null;
            return (
              <li key={request.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-5">
                <Link href={`/pets/${request.pet_id}`} className="relative aspect-square overflow-hidden rounded-control bg-wash" tabIndex={-1} aria-hidden>
                  <Photo path={request.pet.photo_path} alt="" kind={species.find((kind) => kind.id === request.pet.species_id)?.name} sizes="72px" />
                </Link>
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                    <h2 className="font-semibold leading-snug">
                      <Link href={`/pets/${request.pet_id}`} className="hover:underline">
                        {request.pet.title}
                      </Link>
                    </h2>
                    <Status of="request" value={request.status} />
                  </div>
                  <p className="text-[15px] text-muted">
                    {adoption ? "Free to adopt" : taka(request.pet.price)}, asked {timeAgo(request.created_at)}
                  </p>
                  <p className="mt-2 line-clamp-2 break-words border-l-2 border-line pl-3 text-[15px]">{request.message}</p>
                  {phone && (
                    <p className="mt-3">
                      The owner said yes. Call{" "}
                      <a href={`tel:${phone}`} className="font-bold text-navy underline underline-offset-4">
                        {phone}
                      </a>
                    </p>
                  )}
                  {request.status === "pending" && (
                    <div className="mt-3">
                      <ConfirmButton action={cancelRequest.bind(null, request.id)} title="Take back this request?" question="The owner no longer sees it. You can ask again while the pet is available." confirmLabel="Take it back" cancelLabel="Keep it">
                        Take back
                      </ConfirmButton>
                    </div>
                  )}
                  {order && request.status === "accepted" && (
                    <div className="mt-3">
                      <ButtonLink href={`/account/orders/${order.id}`} size="sm" look={order.status === "pending" ? "sun" : "outline"}>
                        {order.status === "pending" ? `Pay ${taka(order.total_amount)}` : "See the order"}
                      </ButtonLink>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/requests", query, { page })} />
    </>
  );
}
