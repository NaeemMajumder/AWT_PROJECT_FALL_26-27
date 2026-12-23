"use client";

import { CloudOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";

/** Shown when the API is down or a page breaks. Trying again loads the data again, not only the screen. */
export function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  useEffect(() => console.error(error), [error]);

  return (
    <div className="shell pt-16 text-center">
      <CloudOff className="mx-auto size-12 text-teal" strokeWidth={1.5} aria-hidden />
      <h1 className="page-title mt-5">This page did not load</h1>
      <p className="mx-auto mt-2 max-w-md text-[17px]">Our server did not answer. Your cart and orders are safe. Wait a moment and try again.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button
          busy={busy}
          busyText="Trying"
          onClick={() =>
            start(() => {
              router.refresh();
              reset();
            })
          }
        >
          Try again
        </Button>
        <ButtonLink href="/" look="outline">
          Go to the home page
        </ButtonLink>
      </div>
    </div>
  );
}
