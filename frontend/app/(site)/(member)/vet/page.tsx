import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck2, ChevronLeft, ChevronRight } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { JoinCall } from "@/components/account/join-call";
import { Badge, Status } from "@/components/ui/badge";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Notice } from "@/components/ui/notice";
import { changeVisit } from "@/lib/actions/bookings";
import { apiAsUser } from "@/lib/api";
import { one } from "@/lib/catalog";
import { clock, dayName, plural, todayInDhaka } from "@/lib/format";
import { requireVet } from "@/lib/session";
import { dhakaNow } from "@/lib/slots";
import type { Consultation } from "@/types/api";

export const metadata: Metadata = { title: "Schedule" };

function shift(day: string, days: number) {
  return new Date(new Date(day + "T00:00:00Z").getTime() + days * 86400000).toISOString().slice(0, 10);
}

export default async function VetPage({ searchParams }: PageProps<"/vet">) {
  await requireVet();
  const asked = one(await searchParams, "day");
  const today = todayInDhaka();
  const day = /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) ? asked : today;
  const all = await apiAsUser<Consultation[]>("/consultations/vet");
  const list = all.filter((visit) => visit.date === day);
  const waiting = all.filter((visit) => visit.status === "pending" && visit.date >= today && visit.date !== day);
  const busy = new Map<string, number>();
  for (const visit of all) if (visit.status !== "cancelled") busy.set(visit.date, (busy.get(visit.date) ?? 0) + 1);
  const now = dhakaNow();
  const clockNow = `${String(Math.floor(now.minutes / 60)).padStart(2, "0")}:${String(now.minutes % 60).padStart(2, "0")}`;
  const started = (visit: Consultation) => visit.date + visit.start_time.slice(0, 5) <= now.date + clockNow;
  const week = Array.from({ length: 7 }, (_, index) => shift(day, index - 3));

  return (
    <>
      <Heading title="Schedule" action={<ButtonLink href="/vet/settings" look="outline">Hours and fee</ButtonLink>} />

      {waiting.length > 0 && (
        <Notice tone="wait" className="mb-6" title={waiting.length === 1 ? "A booking on another day waits for your answer" : `${waiting.length} bookings on other days wait for your answer`} action={<ButtonLink href={`/vet?day=${waiting[0].date}`} size="sm">Go to {dayName(waiting[0].date, "short")}</ButtonLink>} />
      )}

      <nav aria-label="Days" className="flex items-center gap-1.5">
        <Link href={`/vet?day=${shift(day, -1)}`} aria-label="Day before" className={buttonClass("plain", "md", "!px-2")}>
          <ChevronLeft className="size-5" />
        </Link>
        <ul className="grid flex-1 grid-cols-5 gap-1.5 sm:grid-cols-7">
          {week.map((date, index) => (
            <li key={date} className={index === 0 || index === 6 ? "max-sm:hidden" : undefined}>
              <Link
                href={`/vet?day=${date}`}
                aria-current={date === day ? "date" : undefined}
                className={`block rounded-control border py-2 text-center leading-tight ${date === day ? "border-navy bg-navy text-white" : "border-line text-ink hover:border-navy"}`}
              >
                <span className="block text-sm">{date === today ? "Today" : dayName(date, "short").split(/[ ,]/)[0]}</span>
                <span className="block text-lg font-bold">{Number(date.slice(8))}</span>
                <span className={`block text-sm ${date === day ? "text-[#c9d5f0]" : "text-muted"}`}>{busy.get(date) ? plural(busy.get(date)!, "visit") : "Free"}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={`/vet?day=${shift(day, 1)}`} aria-label="Next day" className={buttonClass("plain", "md", "!px-2")}>
          <ChevronRight className="size-5" />
        </Link>
      </nav>

      <h2 className="section-title mt-8">{day === today ? "Today" : dayName(day)}</h2>
      {list.length === 0 ? (
        <div className="mt-4">
          <Empty icon={CalendarCheck2} title="No visits on this day" action={day !== today && <ButtonLink href="/vet" look="outline">Go to today</ButtonLink>} />
        </div>
      ) : (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {list.map((visit) => (
            <li key={visit.id} className="grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[7rem_1fr]">
              <p className="text-lg font-bold text-ink">
                {clock(visit.start_time)}
                <span className="block text-sm font-normal text-muted max-sm:ml-2 max-sm:inline">to {clock(visit.end_time)}</span>
              </p>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-lg font-bold">
                    {visit.pet_name} <span className="font-normal text-body">({visit.species?.name.toLowerCase()})</span>
                  </h3>
                  <Status of="visit" value={visit.status} />
                  <Badge>{visit.mode === "online" ? "Video call" : "Chamber"}</Badge>
                </div>
                <p className="mt-1.5 max-w-xl break-words">{visit.problem_note}</p>
                {(visit.status === "pending" || visit.status === "confirmed") && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    {visit.status === "pending" && (
                      <ConfirmButton look="primary" size="md" action={changeVisit.bind(null, visit.id, "confirm")}>
                        Confirm
                      </ConfirmButton>
                    )}
                    {visit.status === "confirmed" && visit.mode === "online" && <JoinCall id={visit.id} date={visit.date} start={visit.start_time} end={visit.end_time} />}
                    {visit.status === "confirmed" && started(visit) && (
                      <ConfirmButton size="md" action={changeVisit.bind(null, visit.id, "complete")} title={`Is the visit with ${visit.pet_name} finished?`} question="The owner can then write a review. You can not open it again." confirmLabel="Yes, it is finished" cancelLabel="Not yet">
                        Mark as finished
                      </ConfirmButton>
                    )}
                    <ConfirmButton look="danger" size="md" action={changeVisit.bind(null, visit.id, "vet-cancel")} title="Cancel this visit?" question="The owner sees it as cancelled. They do not get a message, so call them if it is soon." confirmLabel="Cancel the visit" cancelLabel="Keep it">
                      Cancel
                    </ConfirmButton>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
