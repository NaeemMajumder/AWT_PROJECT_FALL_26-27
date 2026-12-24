import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Inbox } from "lucide-react";
import { GalleryForm } from "@/components/forms/gallery-form";
import { PetEditForm } from "@/components/forms/pet-edit-form";
import { Photo } from "@/components/photo";
import { Avatar } from "@/components/ui/avatar";
import { Status } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Notice } from "@/components/ui/notice";
import { acceptRequest, rejectRequest } from "@/lib/actions/requests";
import { withdrawPet } from "@/lib/actions/pets";
import { apiAsUser } from "@/lib/api";
import { getPet } from "@/lib/catalog";
import { age, photosOf, taka, timeAgo } from "@/lib/format";
import { requireUser } from "@/lib/session";
import type { ReceivedRequest } from "@/types/api";

export const metadata: Metadata = { title: "My listing" };

export default async function MyPetPage({ params }: PageProps<"/account/pets/[id]">) {
  const [user, pet] = await Promise.all([requireUser(), getPet((await params).id)]);
  if (!pet || pet.owner_id !== user.id) notFound();
  const requests = await apiAsUser<ReceivedRequest[]>(`/pet-requests/pet/${pet.id}`);
  const adoption = pet.listing_type === "adoption";
  const open = requests.filter((item) => item.status === "pending");
  const answered = requests.filter((item) => item.status !== "pending");
  const editable = pet.status === "pending_review" || pet.status === "available";

  return (
    <>
      <p className="mb-3">
        <Link href="/account/pets" className="text-link">
          All my listings
        </Link>
      </p>
      <header className="grid grid-cols-[6rem_1fr] items-center gap-5 sm:grid-cols-[8rem_1fr]">
        <span className="relative aspect-square overflow-hidden rounded-photo bg-wash">
          <Photo path={pet.photo_path} alt={pet.title} kind={pet.species?.name} sizes="128px" />
        </span>
        <div>
          <h1 className="page-title">{pet.title}</h1>
          <p className="mt-1">
            {adoption ? "Free to adopt" : taka(pet.price)}, {age(pet.birth_date)}, {pet.district}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-3">
            <Status of="pet" value={pet.status} />
            {["available", "reserved", "sold", "adopted", "in_auction"].includes(pet.status) && (
              <Link href={`/pets/${pet.id}`} className="text-link inline-flex min-h-8 items-center text-[15px]">
                See the public page
              </Link>
            )}
          </div>
        </div>
      </header>

      {pet.status === "pending_review" && (
        <Notice tone="wait" className="mt-6" title="We are checking this listing">
          It is not public yet. You can still change it.
        </Notice>
      )}
      {pet.status === "rejected" && (
        <Notice tone="bad" className="mt-6" title="This listing was not approved" action={<ButtonLink href="/account/pets/new" size="sm">List again</ButtonLink>}>
          Check that the photo is clear and the age and vaccine details are right, then list it again.
        </Notice>
      )}
      {pet.status === "reserved" && (
        <Notice className="mt-6" title="You said yes to a buyer">
          They have 24 hours to pay. If they do not, the pet goes back on sale by itself.
        </Notice>
      )}

      <section className="mt-10">
        <h2 className="section-title">Requests {open.length > 0 && `(${open.length})`}</h2>
        {requests.length === 0 ? (
          <div className="mt-4">
            <Empty icon={Inbox} title="No requests yet">
              When someone asks for this pet, their message shows up here.
            </Empty>
          </div>
        ) : (
          <>
            {open.length > 1 && <p className="mt-2">Read them all first. When you say yes to one, the others are closed.</p>}
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {[...open, ...answered].map((request) => (
                <li key={request.id} className="flex gap-4 py-5">
                  <Avatar name={request.requester.name} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-bold text-ink">{request.requester.name}</span>
                      <span className="text-sm text-muted">{timeAgo(request.created_at)}</span>
                      {request.status !== "pending" && <Status of="request" value={request.status} />}
                    </p>
                    <p className="mt-1 whitespace-pre-line break-words">{request.message}</p>
                    {request.requester.phone && (
                      <p className="mt-2">
                        Phone:{" "}
                        <a href={`tel:${request.requester.phone}`} className="font-bold text-navy underline underline-offset-4">
                          {request.requester.phone}
                        </a>
                      </p>
                    )}
                    {request.status === "pending" && pet.status === "available" && (
                      <div className="mt-3.5 flex flex-wrap gap-2.5">
                        <ConfirmButton
                          look="primary"
                          size="md"
                          action={acceptRequest.bind(null, request.id)}
                          title={`Say yes to ${request.requester.name}?`}
                          question={
                            adoption
                              ? "The pet is marked as adopted, the other requests are closed, and you two can see each other's phone number."
                              : `The pet is kept for ${request.requester.name} for 24 hours while they pay ${taka(pet.price)}. The other requests are closed.`
                          }
                          confirmLabel="Yes, accept"
                        >
                          Accept
                        </ConfirmButton>
                        <ConfirmButton size="md" action={rejectRequest.bind(null, request.id)} title={`Say no to ${request.requester.name}?`} question="They get a message that you chose no. You can not change it later." confirmLabel="Say no">
                          Decline
                        </ConfirmButton>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {editable && (
        <section className="mt-12 max-w-2xl">
          <h2 className="section-title mb-5">Photos and video</h2>
          <GalleryForm key={[...photosOf(pet), pet.video_url].join()} kind="pets" id={pet.id} photos={photosOf(pet)} video={pet.video_url} />
          <h2 className="section-title mb-5 mt-12">Change the listing</h2>
          <PetEditForm pet={pet} />
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="max-w-sm">
              <span className="block font-bold text-ink">Take it down</span>
              For when the pet has a home already, or you changed your mind.
            </p>
            <ConfirmButton
              look="danger"
              size="md"
              action={withdrawPet.bind(null, pet.id)}
              title="Take this listing down?"
              question="Nobody can find it any more. To bring it back you list the pet again."
              confirmLabel="Take it down"
              cancelLabel="Keep it"
            >
              Take down
            </ConfirmButton>
          </div>
        </section>
      )}
    </>
  );
}
