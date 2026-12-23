import { ViewTransition } from "react";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { taka } from "@/lib/format";
import { categoryLabel } from "@/lib/constants";
import type { Product } from "@/types/api";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  return (
    <article className="group relative">
      <ViewTransition name={`product-${product.id}`} share="photo" default="none">
        <div className="relative aspect-square overflow-hidden rounded-photo bg-wash">
          <Photo
            path={product.image_path}
            alt={product.name}
            kind={product.category}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            zoom
          />
        </div>
      </ViewTransition>
      <div className="pt-3">
        <h3 className="line-clamp-2 min-h-[2.75em] font-semibold leading-snug">
          <Link href={`/shop/${product.id}`} className="after:absolute after:inset-0 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-teal-bright group-hover:underline underline-offset-3">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-sm text-muted">
          {product.for_species ? `${categoryLabel(product.category)} for ${product.for_species.toLowerCase()}s` : categoryLabel(product.category)}
        </p>
        <p className="mt-1.5 flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold text-navy">{taka(product.price)}</span>
          <Stock count={product.stock} />
        </p>
      </div>
    </article>
  );
}

export function Stock({ count }: { count: number }) {
  if (count === 0) return <span className="text-sm font-semibold text-bad">Out of stock</span>;
  if (count <= 5) return <span className="text-sm font-semibold text-wait">Only {count} left</span>;
  return null;
}
