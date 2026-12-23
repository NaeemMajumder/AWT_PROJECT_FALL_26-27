import type { Metadata } from "next";
import { Heading } from "@/components/account/heading";
import { DayBars } from "@/components/day-bars";
import { Stat, Stats } from "@/components/stat";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Rating } from "@/components/ui/stars";
import { api, apiAsUser } from "@/lib/api";
import { getSellerReviews } from "@/lib/catalog";
import { perDay } from "@/lib/days";
import { plural, taka } from "@/lib/format";
import { requireSeller } from "@/lib/session";
import type { MyAuction, Pet, Product, Sale } from "@/types/api";

export const metadata: Metadata = { title: "Sales overview" };

export default async function SellerPage() {
  const profile = await requireSeller();
  const [sales, products, pets, auctions, reviews] = await Promise.all([
    apiAsUser<Sale[]>("/orders/sales"),
    apiAsUser<Product[]>("/products/my"),
    apiAsUser<Pet[]>("/pets/my"),
    api<MyAuction[]>("/auctions/my-auctions", { auth: true }).catch(() => []),
    getSellerReviews(profile.user_id),
  ]);
  const paid = sales.filter((sale) => ["paid", "completed"].includes(sale.order.status));
  const total = paid.reduce((sum, sale) => sum + Number(sale.unit_price) * sale.quantity, 0);
  const toSend = sales.filter((sale) => sale.product_id && (sale.order.status === "paid" || sale.order.status === "pending")).length;
  const low = products.filter((product) => product.is_active && product.stock <= 5);
  const offers = auctions.filter((auction) => auction.status === "awaiting_seller");

  return (
    <>
      <Heading title={profile.shop_name} note={<Rating average={reviews.average_rating} total={reviews.total} />} action={<ButtonLink href="/seller/products/new">Add a product</ButtonLink>} />

      <div className="mb-6 space-y-3 empty:hidden">
        {offers.length > 0 && (
          <Notice tone="wait" title={`${plural(offers.length, "auction")} ended without a bid`} action={<ButtonLink href="/seller/auctions" size="sm">Answer the offer</ButtonLink>}>
            You have 24 hours to run it again at a lower price.
          </Notice>
        )}
        {low.length > 0 && (
          <Notice tone="wait" title={`${plural(low.length, "product")} almost gone`} action={<ButtonLink href="/seller/products?show=low" size="sm" look="outline">Update the stock</ButtonLink>}>
            {low
              .slice(0, 3)
              .map((product) => `${product.name} (${product.stock})`)
              .join(", ")}
          </Notice>
        )}
      </div>

      <Stats>
        <Stat label="Earned so far" value={taka(total)} />
        <Stat label="Items sold" value={paid.reduce((sum, sale) => sum + sale.quantity, 0)} href="/seller/sales" />
        <Stat label="To prepare" value={toSend} href="/seller/sales?show=open" alert={toSend > 0} />
        <Stat label="Pets listed" value={pets.filter((pet) => ["available", "in_auction"].includes(pet.status)).length} href="/account/pets" />
      </Stats>

      <section className="mt-10">
        <h2 className="section-title">Paid sales, last 14 days</h2>
        <div className="mt-4">
          <DayBars data={perDay(paid.map((sale) => ({ at: sale.order.created_at, value: Number(sale.unit_price) * sale.quantity })), 14)} name="sold" money />
        </div>
      </section>
    </>
  );
}
