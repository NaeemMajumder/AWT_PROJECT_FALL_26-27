import Link from "next/link";
import { CircleUserRound, LogOut } from "lucide-react";
import { Menu } from "./menu";
import { buttonClass } from "@/components/ui/button";
import { logout } from "@/lib/actions/auth";
import { getSellerProfile, getUser, getVetProfile } from "@/lib/session";

const row = "flex min-h-10 items-center rounded-control px-3 text-ink hover:bg-navy-soft";

export async function AccountMenu() {
  const user = await getUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonClass("plain", "md", "max-sm:!px-3")}>
          Log in
        </Link>
        <Link href="/register" className={buttonClass("primary", "md", "max-md:hidden whitespace-nowrap")}>
          Create account
        </Link>
      </div>
    );
  }

  const [seller, vet] = await Promise.all([getSellerProfile(), getVetProfile()]);

  return (
    <Menu
      label="Your account"
      button={
        <>
          <CircleUserRound className="size-6" strokeWidth={1.8} aria-hidden />
          <span className="max-w-28 truncate max-lg:hidden">{user.name.split(" ").find((word) => word !== "Dr.") ?? user.name}</span>
        </>
      }
    >
      <div className="border-b border-line px-3 pb-2.5 pt-1.5">
        <p className="truncate font-bold text-ink">{user.name}</p>
        <p className="truncate text-sm text-muted">{user.email}</p>
      </div>
      <nav className="py-1.5" aria-label="Account">
        {user.role === "admin" && (
          <Link href="/admin" className={row}>
            Admin panel
          </Link>
        )}
        {vet?.status === "approved" && (
          <Link href="/vet" className={row}>
            Vet schedule
          </Link>
        )}
        {seller?.status === "approved" && (
          <Link href="/seller" className={row}>
            Seller center
          </Link>
        )}
        <Link href="/account" className={row}>
          My account
        </Link>
        <Link href="/account/orders" className={row}>
          Orders
        </Link>
        <Link href="/account/bookings" className={row}>
          Vet bookings
        </Link>
        <Link href="/account/pets" className={row}>
          My pet listings
        </Link>
      </nav>
      <form action={logout} className="border-t border-line pt-1.5">
        <button type="submit" className={`${row} w-full gap-2`}>
          <LogOut className="size-4.5" aria-hidden /> Log out
        </button>
      </form>
    </Menu>
  );
}
