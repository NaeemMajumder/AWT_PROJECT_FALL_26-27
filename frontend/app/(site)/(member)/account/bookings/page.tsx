import type { Metadata } from "next";
import Link from "next/link";
import { CalendarHeart } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { JoinCall } from "@/components/account/join-call";
import { ReviewButton } from "@/components/account/review-form";
import { Status } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { cancelVisit } from "@/lib/actions/bookings";
import { apiAsUser } from "@/lib/api";
import { getVetReviews, getVets, one, paginate, withQuery } from "@/lib/catalog";
import { chamber, clock, dayName, todayInDhaka } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { dhakaNow } from "@/lib/slots";
import type { Consultation } from "@/types/api";

export const metadata: Metadata = { title: "Vet bookings" };

export default async function BookingsPage({ searchParams }: PageProps<"/account/bookings">) {
  const query = await searchParams;
  const [user, visits, vets] = await Promise.all([requireUser(), apiAsUser<Consultation[]>("/consultations/my"), getVets()]);
  const now = dhakaNow();
  const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const coming = (visit: Consultation) => ["pending", "confirmed"].includes(visit.status) && (visit.date > now.date || (visit.date === now.date && minutes(visit.end_time) > now.minutes));
  const next = visits.filter(coming).sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
  const past = visits.filter((visit) => !coming(visit));
  const list = paginate(past, one(query, "page"), 8);
  const vetName = (visit: Consultation) => vets.find((vet) => vet.id === visit.vet_id)?.user?.name ?? "The vet";
  const reviews = new Map(await Promise.all([...new Set(past.map((visit) => visit.vet_id))].map(async (id) => [id, await getVetReviews(id)] as const)));
  const reviewed = (visit: Consultation) =>
    reviews.get(visit.vet_id)?.reviews.some((review) => review.reviewer === user.name && new Date(review.created_at) > new Date(visit.created_at)) ?? false;

  if (!visits.length) {
    return (
      <>
        <Heading title="Vet bookings" />
        <Empty icon={CalendarHeart} title="No bookings yet" action={<ButtonLink href="/vets">Find a vet</ButtonLink>}>
          Book a video call or a visit. It shows up here with the time and the call button.
        </Empty>
      </>
    );
  }

  return (
    <>
      <Heading title="Vet bookings" action={<ButtonLink href="/vets">Book another</ButtonLink>} />
      <h2 className="section-title">Coming up</h2>
      {next.length ? (
        <ul className="mt-4 space-y-4">
          {next.map((visit) => (
            <li key={visit.id} className="rounded-panel border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                <div>
                  <p className="text-xl font-bold text-ink">
                    {visit.date === todayInDhaka() ? "Today" : dayName(visit.date)} at {clock(visit.start_time)}
                  </p>
                  <p className="mt-1">
                    <Link href={`/vets/${visit.vet_id}`} className="font-semibold text-ink hover:underline">
                      {vetName(visit)}
                    </Link>
                    {visit.mode === "online" ? ", video call" : visit.vet && `, ${chamber(visit.vet)}`}
                  </p>
                  <p className="text-muted">
                    {visit.pet_name}, {visit.species?.name.toLowerCase()}: {visit.problem_note}
                  </p>
                </div>
                <Status of="booking" value={visit.status} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 empty:hidden">
                {visit.status === "confirmed" && visit.mode === "online" && <JoinCall id={visit.id} date={visit.date} start={visit.start_time} end={visit.end_time} />}
                {(visit.date > now.date || minutes(visit.start_time) > now.minutes) && (
                  <ConfirmButton size="sm" action={cancelVisit.bind(null, visit.id)} title="Cancel this booking?" question={`${dayName(visit.date)} at ${clock(visit.start_time)} goes back to other people.`} confirmLabel="Cancel the booking" cancelLabel="Keep it">
                    Cancel booking
                  </ConfirmButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3">Nothing booked.</p>
      )}

      {past.length > 0 && (
        <>
          <h2 className="section-title mt-12">Before</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {list.items.map((visit) => (
              <li key={visit.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                <div>
                  <p className="font-semibold text-ink">
                    {vetName(visit)}, {dayName(visit.date, "short")} at {clock(visit.start_time)}
                  </p>
                  <p className="text-[15px] text-muted">
                    {visit.pet_name}: {visit.problem_note}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Status of="booking" value={visit.status} />
                  {visit.status === "completed" && !reviewed(visit) && <ReviewButton target={{ consultation_id: visit.id }} who={vetName(visit)} size="sm" />}
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/bookings", query, { page })} />
        </>
      )}
    </>
  );
}
