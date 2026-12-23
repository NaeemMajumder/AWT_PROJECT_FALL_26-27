import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts } from "@/components/facts";
import { ReviewList } from "@/components/reviews";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Rating } from "@/components/ui/stars";
import { BookingForm } from "@/components/vets/booking-form";
import { getSpecies, getVet, getVetReviews } from "@/lib/catalog";
import { clock, taka, todayInDhaka } from "@/lib/format";
import { getUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/vets/[id]">): Promise<Metadata> {
  const vet = await getVet((await params).id);
  return vet ? { title: vet.user?.name ?? "Vet", description: `${vet.specialisation} in ${vet.upazila}, ${vet.district}` } : { title: "Vet not found" };
}

export default async function VetPage({ params }: PageProps<"/vets/[id]">) {
  const vet = await getVet((await params).id);
  if (!vet) notFound();
  const [user, species, reviews] = await Promise.all([getUser(), getSpecies(), getVetReviews(vet.id)]);
  const name = vet.user?.name ?? "Vet";
  const days = Array.from({ length: 14 }, (_, index) => todayInDhaka(index));

  return (
    <div className="shell">
      <Breadcrumbs items={[{ href: "/vets", label: "Vets" }]} current={name} />
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_minmax(0,460px)]">
        <div className="min-w-0">
          <div className="flex items-start gap-5">
            <Avatar name={name} className="size-20 text-2xl" />
            <div className="min-w-0">
              <h1 className="text-[2rem] font-bold leading-tight tracking-tight">{name}</h1>
              <p className="mt-1 text-[17px]">{vet.specialisation}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Rating average={reviews.average_rating} total={reviews.total} />
                <Badge tone="good">Registration checked</Badge>
              </div>
            </div>
          </div>
          <div className="mt-7">
            <Facts
              items={[
                ["Fee", Number(vet.fee) === 0 ? "Free" : `${taka(vet.fee)} for ${vet.slot_minutes} minutes`],
                ["Working hours", `${clock(vet.work_start)} to ${clock(vet.work_end)}`],
                ["How you meet", vet.modes.length === 2 ? "Video call or at the chamber" : vet.modes[0] === "online" ? "Video call only" : "At the chamber only"],
                ["Chamber", `${vet.chamber_address}, ${vet.upazila}, ${vet.district}`],
                ["BVC number", vet.registration_no],
              ]}
            />
          </div>
          <Notice tone="wait" className="mt-6" title="Is it an emergency?">
            Heavy bleeding, a seizure or trouble breathing can not wait for a booking. Take your pet to the nearest animal hospital now.
          </Notice>
          <div className="mt-10 max-lg:hidden">
            <ReviewList reviews={reviews} title="Reviews" />
          </div>
        </div>

        <aside aria-label="Book a time" className="lg:row-span-2">
          <div className="rounded-panel border border-line p-5 sm:p-6">
            {!user ? (
              <>
                <h2 className="text-xl font-bold">Book a time</h2>
                <p className="mt-1.5">Log in to see which times are free. It takes a minute if you are new.</p>
                <Link href={`/login?next=${encodeURIComponent(`/vets/${vet.id}`)}`} className={buttonClass("sun", "lg", "mt-5 w-full")}>
                  Log in to book
                </Link>
                <Link href={`/register?next=${encodeURIComponent(`/vets/${vet.id}`)}`} className={buttonClass("outline", "lg", "mt-2.5 w-full")}>
                  Create an account
                </Link>
              </>
            ) : user.id === vet.user_id ? (
              <Notice title="This is your own page">Owners see your page like this. You can not book yourself.</Notice>
            ) : (
              <BookingForm
                vet={{ id: vet.id, name, fee: vet.fee, modes: vet.modes, work_start: vet.work_start, work_end: vet.work_end, slot_minutes: vet.slot_minutes, chamber_address: `${vet.chamber_address}, ${vet.upazila}` }}
                species={species}
                days={days}
              />
            )}
          </div>
        </aside>
        <div className="lg:hidden">
          <ReviewList reviews={reviews} title="Reviews" />
        </div>
      </div>
    </div>
  );
}
