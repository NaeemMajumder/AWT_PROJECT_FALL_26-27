import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/account/heading";
import { VetHoursForm } from "@/components/forms/vet-hours-form";
import { requireVet } from "@/lib/session";

export const metadata: Metadata = { title: "Hours and fee" };

export default async function VetSettingsPage() {
  const vet = await requireVet();
  return (
    <>
      <Heading
        title="Hours and fee"
        note={
          <>
            Visits that are already booked keep their old time.{" "}
            <Link href={`/vets/${vet.id}`} className="text-link">
              See your public page
            </Link>
          </>
        }
      />
      <VetHoursForm vet={vet} />
    </>
  );
}
