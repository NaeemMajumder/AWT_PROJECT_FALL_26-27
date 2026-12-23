import type { Metadata } from "next";
import { ShoppingCart } from "lucide-react";
import { ProductCard } from "@/components/cards/product-card";
import { CartLine } from "@/components/cart/cart-line";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { apiAsUser } from "@/lib/api";
import { getProducts } from "@/lib/catalog";
import { plural, taka } from "@/lib/format";
import type { Cart } from "@/types/api";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const [cart, products] = await Promise.all([apiAsUser<Cart>("/cart"), getProducts()]);
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const blocked = cart.items.some((item) => !item.product.is_active || item.product.stock < item.quantity);
  const ideas = products.filter((product) => product.stock > 0 && !cart.items.some((item) => item.product_id === product.id)).slice(0, 4);

  if (!cart.items.length) {
    return (
      <div className="shell pt-6">
        <h1 className="page-title mb-6">Your cart</h1>
        <Empty icon={ShoppingCart} title="Your cart is empty" action={<ButtonLink href="/shop">Go to the shop</ButtonLink>}>
          Food, toys and other supplies go here. Pets are different: you ask the owner first.
        </Empty>
        <Ideas products={ideas} title="New in the shop" />
      </div>
    );
  }

  return (
    <div className="shell pt-6">
      <h1 className="page-title">Your cart</h1>
      <p className="mt-1">{plural(count, "item")}</p>
      <div className="mt-5 grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-line border-y border-line">
          {cart.items.map((item) => (
            <CartLine key={item.id} item={item} />
          ))}
        </ul>
        <aside aria-label="Summary" className="max-md:hidden">
          <div className="rounded-panel bg-wash p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Summary</h2>
            <dl className="mt-4 space-y-2.5">
              <div className="flex justify-between">
                <dt>{plural(count, "item")}</dt>
                <dd className="font-semibold text-ink">{taka(cart.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd className="text-right">Told on the phone</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-bold text-ink">Total</dt>
                <dd className="text-2xl font-bold text-navy">{taka(cart.total)}</dd>
              </div>
            </dl>
            <Go blocked={blocked} className="mt-5 w-full" />
            <ButtonLink href="/shop" look="plain" className="mt-2 w-full">
              Keep shopping
            </ButtonLink>
          </div>
        </aside>
      </div>
      <Ideas products={ideas} title="You may also need" />

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
        <p className="shrink-0 leading-tight">
          <span className="block text-sm text-muted">Total</span>
          <span className="text-lg font-bold text-navy">{taka(cart.total)}</span>
        </p>
        <Go blocked={blocked} className="flex-1" />
      </div>
    </div>
  );
}

function Go({ blocked, className }: { blocked: boolean; className: string }) {
  if (blocked) {
    return (
      <p className={`rounded-control bg-bad-soft px-4 py-3 text-[15px] font-semibold text-bad ${className}`} role="alert">
        Fix the red lines first
      </p>
    );
  }
  return (
    <ButtonLink href="/checkout" look="sun" size="lg" className={className}>
      Go to checkout
    </ButtonLink>
  );
}

function Ideas({ products, title }: { products: Parameters<typeof ProductCard>[0]["product"][]; title: string }) {
  if (!products.length) return null;
  return (
    <section className="mt-16">
      <h2 className="section-title mb-6">{title}</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
