import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { AccountMenu } from "./account-menu";
import { BellButton, CartButton } from "./cart-button";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { Search } from "./search";
import { getUser } from "@/lib/session";

export function Header() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white md:border-b-0">
        <div className="shell flex flex-wrap items-center gap-x-6 gap-y-2.5 py-2.5 md:h-20 md:flex-nowrap md:py-0">
          <Logo className="h-9 shrink-0 md:h-12" />
          <div className="order-last w-full min-w-0 md:order-none md:mx-auto md:max-w-xl md:flex-1">
            <Suspense fallback={<div className="h-12 rounded-control border-2 border-navy" />}>
              <Search />
            </Suspense>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
            <Suspense fallback={<div className="h-11 w-24" />}>
              <SignedInOnly>
                <BellButton />
              </SignedInOnly>
              <div className="max-md:hidden">
                <CartButton />
              </div>
              <AccountMenu />
            </Suspense>
          </div>
        </div>
      </header>
      <div className="border-b border-line max-md:hidden">
        <nav aria-label="Main" className="shell flex items-center justify-between">
          <Suspense fallback={<div className="h-12" />}>
            <NavLinks />
          </Suspense>
          <ButtonLink href="/account/pets/new" look="outline" size="sm">
            Sell or give a pet
          </ButtonLink>
        </nav>
      </div>
    </>
  );
}

async function SignedInOnly({ children }: { children: React.ReactNode }) {
  return (await getUser()) ? children : null;
}
