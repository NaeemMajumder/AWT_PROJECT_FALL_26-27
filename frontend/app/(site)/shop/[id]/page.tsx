import { ViewTransition } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Banknote, PhoneCall } from "lucide-react";
import { ProductCard, Stock } from "@/components/cards/product-card";
import { Facts } from "@/components/facts";
import { Photo } from "@/components/photo";
import { ReviewList } from "@/components/reviews";
import { AddToCart } from "@/components/shop/add-to-cart";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Rating } from "@/components/ui/stars";
import { getProduct, getProducts, getSellerReviews } from "@/lib/catalog";
import { categoryLabel } from "@/lib/constants";
import { many, photo, taka } from "@/lib/format";
import { getUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/shop/[id]">): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Product not found" };
  const image = photo(product.image_path);
  return { title: product.name, description: product.description ?? undefined, openGraph: image ? { images: [image] } : undefined };
}

export default async function ProductPage({ params }: PageProps<"/shop/[id]">) {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  const [user, all, reviews] = await Promise.all([getUser(), getProducts(), getSellerReviews(product.seller_id)]);
  const mine = user?.id === product.seller_id;
  if (!product.is_active && !mine) {
    return (
      <div className="shell pt-10">
        <Notice tone="wait" title={`${product.name} is not sold any more`} action={<ButtonLink href="/shop" size="sm">Go to the shop</ButtonLink>} />
      </div>
    );
  }

  const related = all
    .filter((other) => other.id !== product.id && (other.category === product.category || (!!product.for_species && other.for_species === product.for_species)))
    .sort((a, b) => Number(b.for_species === product.for_species) - Number(a.for_species === product.for_species))
    .slice(0, 4);

  return (
    <div className="shell">
      <Breadcrumbs items={[{ href: "/shop", label: "Shop" }, { href: `/shop?category=${product.category}`, label: categoryLabel(product.category) }]} current={product.name} />
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
        <ViewTransition name={`product-${product.id}`} share="photo" default="none">
          <div className="relative aspect-square overflow-hidden rounded-panel bg-wash">
            <Photo path={product.image_path} alt={product.name} kind={product.category} sizes="(min-width: 1024px) 600px, 100vw" priority />
          </div>
        </ViewTransition>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="text-[2rem] font-bold leading-tight tracking-tight">{product.name}</h1>
          <p className="mt-2 flex items-center gap-1.5">
            <Rating average={reviews.average_rating} total={reviews.total} />
            {reviews.total > 0 && <span className="text-muted">for this seller</span>}
          </p>
          <p className="mt-4 flex items-baseline gap-4">
            <span className="text-3xl font-bold text-navy">{taka(product.price)}</span>
            <Stock count={product.stock} />
          </p>
          {product.description && <p className="mt-4 max-w-prose whitespace-pre-line text-[17px]">{product.description}</p>}

          <div className="mt-6 max-md:hidden">
            {mine ? (
              <Notice title="This is your product" action={<ButtonLink href={`/seller/products/${product.id}`} size="sm">Change price or stock</ButtonLink>} />
            ) : (
              <AddToCart productId={product.id} stock={product.stock} loggedIn={!!user} />
            )}
          </div>

          <ul className="mt-6 space-y-3 border-t border-line pt-5">
            <li className="flex gap-3">
              <Banknote className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden /> Pay online, or in cash when it arrives
            </li>
            <li className="flex gap-3">
              <PhoneCall className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden /> We call you to confirm the address before we send it
            </li>
            <li className="flex gap-3">
              <BadgeCheck className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden /> Sold by a seller we have approved
            </li>
          </ul>
          <div className="mt-5">
            <Facts
              items={[
                ["Category", categoryLabel(product.category)],
                ["For", product.for_species ? many(product.for_species).replace(/^./, (c) => c.toUpperCase()) : "All pets"],
                ["In stock", product.stock > 5 ? "Yes" : String(product.stock)],
              ]}
            />
          </div>
        </div>
      </div>

      <div className="mt-14 max-w-3xl">
        <ReviewList reviews={reviews} title="Reviews of the seller" />
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title mb-6">Goes well with it</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5">
            {related.map((other) => (
              <ProductCard key={other.id} product={other} />
            ))}
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
        <p className="shrink-0 text-lg font-bold text-navy">{taka(product.price)}</p>
        {mine ? (
          <ButtonLink href={`/seller/products/${product.id}`} size="lg" className="flex-1">
            Edit product
          </ButtonLink>
        ) : (
          <AddToCart productId={product.id} stock={product.stock} loggedIn={!!user} bar />
        )}
      </div>
    </div>
  );
}
