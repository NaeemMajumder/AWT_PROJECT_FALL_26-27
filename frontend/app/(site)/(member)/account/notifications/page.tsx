import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { BellOff, CircleCheck, CircleX, Clock3, FileCheck, Gavel, Trophy, type LucideIcon } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { ReadLink } from "@/components/account/read-link";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { readAllNotifications } from "@/lib/actions/profile";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { taka, timeAgo } from "@/lib/format";
import type { Notification, NotificationType } from "@/types/api";

export const metadata: Metadata = { title: "Notifications" };

const looks: Record<NotificationType, { icon: LucideIcon; tone: string; href: (item: Notification) => string; go: string }> = {
  outbid: { icon: Gavel, tone: "text-wait", href: (item) => `/auctions/${item.auction_id}`, go: "Go to the auction" },
  auction_won: { icon: Trophy, tone: "text-good", href: () => "/account/orders", go: "Pay now" },
  no_bid_offer: { icon: Clock3, tone: "text-wait", href: () => "/seller/auctions", go: "Answer the offer" },
  request_accepted: { icon: CircleCheck, tone: "text-good", href: () => "/account/requests", go: "See the request" },
  request_rejected: { icon: CircleX, tone: "text-bad", href: () => "/account/requests", go: "See the request" },
  order_expired: { icon: Clock3, tone: "text-bad", href: () => "/account/orders", go: "See the order" },
  application_reviewed: { icon: FileCheck, tone: "text-teal", href: (item) => (item.message.includes("vet") ? "/apply/vet" : "/apply/seller"), go: "See the answer" },
};

/**
 * The API writes amounts as BDT 105000 and asks vets to log in again, which this site does not need.
 * The minimum bid in an old message is often not true any more, the auction page shows the real one.
 */
function readable(message: string) {
  return message
    .replace(/ The new minimum bid is .*$/, "")
    .replace(" Please login again.", "")
    .replace(/BDT (\d+(?:\.\d+)?)/g, (_, amount) => taka(amount));
}

export default async function NotificationsPage({ searchParams }: PageProps<"/account/notifications">) {
  const query = await searchParams;
  const all = await apiAsUser<Notification[]>("/notifications/my");
  const unread = all.filter((item) => !item.is_read).length;
  const list = paginate(all, one(query, "page"), 12);

  return (
    <>
      <Heading
        title="Notifications"
        action={
          unread > 1 && (
            <ConfirmButton action={readAllNotifications}>Mark all as read</ConfirmButton>
          )
        }
      />
      {all.length === 0 ? (
        <Empty icon={BellOff} title="Nothing new">
          Answers from pet owners, auction news and reminders about payments come here.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {list.items.map((item) => {
            const { icon: Icon, tone, href, go } = looks[item.type];
            return (
              <li key={item.id} className={clsx("flex gap-4 px-3 py-4 max-sm:-mx-1 sm:px-4", !item.is_read && "bg-navy-soft")}>
                <Icon className={clsx("mt-0.5 size-6 shrink-0", tone)} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className={clsx("break-words", item.is_read ? "text-body" : "font-semibold text-ink")}>{readable(item.message)}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-4 text-[15px]">
                    <span className="text-muted">{timeAgo(item.created_at)}</span>
                    {item.is_read ? (
                      <Link href={href(item)} className="text-link inline-flex min-h-9 items-center">
                        {go}
                      </Link>
                    ) : (
                      <ReadLink id={item.id} href={href(item)}>
                        {go}
                      </ReadLink>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/notifications", query, { page })} />
    </>
  );
}
