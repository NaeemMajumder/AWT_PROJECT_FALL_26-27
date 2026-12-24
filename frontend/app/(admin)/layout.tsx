import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, Store } from "lucide-react";
import { AccountNav } from "@/components/account/nav";
import { Logo } from "@/components/layout/logo";
import { buttonClass } from "@/components/ui/button";
import { logout } from "@/lib/actions/auth";
import { getSummary, waitingFor } from "@/lib/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Admin", template: "%s, Pet Bazaar admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const summary = await getSummary();

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-control bg-navy px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="shell flex h-16 items-center gap-1 sm:gap-4">
          <Logo className="h-9 shrink-0" />
          <span className="ml-1 rounded-[6px] bg-navy px-2 py-0.5 text-sm font-semibold text-white">Admin</span>
          <span className="ml-auto truncate text-[15px] max-md:hidden">{user.name}</span>
          <Link href="/" className={buttonClass("plain", "sm", "max-md:ml-auto")}>
            <Store className="size-5" aria-hidden />
            <span className="max-sm:sr-only">See the site</span>
          </Link>
          <form action={logout}>
            <button type="submit" className={buttonClass("plain", "sm")}>
              <LogOut className="size-5" aria-hidden />
              <span className="max-sm:sr-only">Log out</span>
            </button>
          </form>
        </div>
      </header>
      <main id="main" className="shell grid gap-x-12 gap-y-6 pb-20 lg:grid-cols-[210px_minmax(0,1fr)] lg:pt-8">
        <AccountNav
          groups={[
            {
              title: "Daily work",
              links: [
                { href: "/admin", label: "Today" },
                { href: "/admin/approvals", label: "Approvals", count: waitingFor(summary) },
                { href: "/admin/orders", label: "Orders" },
                { href: "/admin/listings", label: "Listings" },
              ],
            },
            {
              title: "Setup",
              links: [
                { href: "/admin/users", label: "People" },
                { href: "/admin/species", label: "Animals and rules" },
              ],
            },
          ]}
        />
        <div className="min-h-[60vh]">{children}</div>
      </main>
    </>
  );
}
