import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { Photo } from "@/components/photo";
import { apiAsUser } from "@/lib/api";
import { taka } from "@/lib/format";
import { requireUser } from "@/lib/session";
import type { Cart } from "@/types/api";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [user, cart] = await Promise.all([requireUser(), apiAsUser<Cart>("/cart")]);
  if (!cart.items.length || cart.items.some((item) => !item.product.is_active || item.product.stock < item.quantity)) redirect("/cart");

  return (
    <div className="shell pt-6">
      <h1 className="page-title">Checkout</h1>
      <div className="mt-7">
        <CheckoutForm
          name={user.name}
          savedPhone={user.phone}
          total={cart.total}
          summary={
            <>
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-bold">Your order</h2>
                <Link href="/cart" className="text-link inline-block py-0.5 text-[15px]">
                  Change
                </Link>
              </div>
              <ul className="mt-4 space-y-3">
                {cart.items.map((item) => (
                  <li key={item.id} className="grid grid-cols-[3.25rem_1fr_auto] items-center gap-3">
                    <span className="relative size-13 overflow-hidden rounded-[6px] bg-white">
                      <Photo path={item.product.image_path} alt="" kind={item.product.category} sizes="52px" />
                    </span>
                    <span className="text-[15px] leading-snug">
                      <span className="line-clamp-2 text-ink">{item.product.name}</span>
                      <span className="text-muted">Quantity {item.quantity}</span>
                    </span>
                    <span className="font-semibold text-ink">{taka(Number(item.product.price) * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-line pt-4">
                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd>Told on the phone</dd>
                </div>
                <div className="flex items-baseline justify-between">
                  <dt className="font-bold text-ink">Total</dt>
                  <dd className="text-2xl font-bold text-navy">{taka(cart.total)}</dd>
                </div>
              </dl>
            </>
          }
        />
      </div>
    </div>
  );
}
