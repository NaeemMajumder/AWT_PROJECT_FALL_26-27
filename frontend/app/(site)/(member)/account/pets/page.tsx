import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, PawPrint } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Photo } from "@/components/photo";
import { Status } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Notice } from "@/components/ui/notice";
import { Pagination } from "@/components/ui/pagination";
import { api, apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { plural, taka } from "@/lib/format";
import type { Pet, ReceivedRequest } from "@/types/api";

export const metadata: Metadata = { title: "My pet listings" };

export default async function MyPetsPage({ searchParams }: PageProps<"/account/pets">) {
  const query = await searchParams;
  const pets = await apiAsUser<Pet[]>("/pets/my");
  const list = paginate(pets, one(query, "page"), 10);
  const waiting = await Promise.all(
    list.items.map((pet) =>
      pet.status === "available"
        ? api<ReceivedRequest[]>(`/pet-requests/pet/${pet.id}`, { auth: true })
            .then((all) => all.filter((item) => item.status === "pending").length)
            .catch(() => 0)
        : 0,
    ),
  );

  return (
    <>
      <Heading title="My pet listings" action={pets.length > 0 && <ButtonLink href="/account/pets/new">List a pet</ButtonLink>} />
      {one(query, "new") && (
        <Notice tone="good" className="mb-6" title="Your listing is sent">
          We check it now. It goes live when the status changes from “Being checked” to “Live”.
        </Notice>
      )}
      {pets.length === 0 ? (
        <Empty icon={PawPrint} title="You have not listed a pet" action={<ButtonLink href="/account/pets/new">List a pet</ButtonLink>}>
          Anyone can find a new home for a pet here. Approved sellers can also sell.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {list.items.map((pet, index) => (
            <li key={pet.id}>
              <Link href={`/account/pets/${pet.id}`} className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4">
                <span className="relative aspect-square overflow-hidden rounded-control bg-wash">
                  <Photo path={pet.photo_path} alt="" kind={pet.species?.name} sizes="72px" />
                </span>
                <span>
                  <span className="line-clamp-2 font-semibold leading-snug text-ink group-hover:underline">{pet.title}</span>
                  <span className="block text-[15px] text-muted">{pet.listing_type === "adoption" ? "Free to adopt" : taka(pet.price)}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Status of="pet" value={pet.status} />
                    {waiting[index] > 0 && <span className="rounded-[6px] bg-sun px-2 text-sm font-bold leading-6 text-navy-deep">{plural(waiting[index], "new request")}</span>}
                  </span>
                </span>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/account/pets", query, { page })} />
    </>
  );
}
