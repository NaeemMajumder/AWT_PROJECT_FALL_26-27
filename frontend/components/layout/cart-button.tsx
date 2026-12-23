import Link from "next/link";
import { Bell, ShoppingCart } from "lucide-react";
import { getCartCount, getUnreadCount } from "@/lib/session";

function Count({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span key={value} className="bump absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[13px] font-bold leading-none text-navy-deep">
      {value > 99 ? "99+" : value}
    </span>
  );
}

const box = "relative grid size-11 place-items-center rounded-control text-ink hover:bg-navy-soft";

export async function CartButton() {
  const count = await getCartCount();
  return (
    <Link href="/cart" className={box} aria-label={count ? `Cart, ${count} items` : "Cart"}>
      <ShoppingCart className="size-6" strokeWidth={1.8} />
      <Count value={count} />
    </Link>
  );
}

export async function BellButton() {
  const count = await getUnreadCount();
  return (
    <Link href="/account/notifications" className={box} aria-label={count ? `Notifications, ${count} new` : "Notifications"}>
      <Bell className="size-6" strokeWidth={1.8} />
      <Count value={count} />
    </Link>
  );
}
