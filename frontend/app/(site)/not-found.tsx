import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="shell pt-16 text-center">
      <SearchX className="mx-auto size-12 text-teal" strokeWidth={1.5} aria-hidden />
      <h1 className="page-title mt-5">This page is not here any more</h1>
      <p className="mx-auto mt-2 max-w-md text-[17px]">The pet may have found a home, or the link is not complete.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/pets">See all pets</ButtonLink>
        <ButtonLink href="/" look="outline">
          Go to the home page
        </ButtonLink>
      </div>
    </div>
  );
}
