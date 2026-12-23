import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { PackagePlus } from "lucide-react";
import { Heading } from "@/components/account/heading";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty } from "@/components/ui/empty";
import { Pagination } from "@/components/ui/pagination";
import { showProduct } from "@/lib/actions/seller";
import { apiAsUser } from "@/lib/api";
import { one, paginate, withQuery } from "@/lib/catalog";
import { categoryLabel } from "@/lib/constants";
import { taka } from "@/lib/format";
import { requireSeller } from "@/lib/session";
import type { Product } from "@/types/api";

export const metadata: Metadata = { title: "Products" };

export default async function SellerProductsPage({ searchParams }: PageProps<"/seller/products">) {
  await requireSeller();
  const query = await searchParams;
  const show = one(query, "show");
  const products = await apiAsUser<Product[]>("/products/my");
  const groups = {
    "": products,
    low: products.filter((product) => product.is_active && product.stock <= 5),
    hidden: products.filter((product) => !product.is_active),
  };
  const list = paginate(groups[show as keyof typeof groups] ?? products, one(query, "page"), 12);

  if (!products.length) {
    return (
      <>
        <Heading title="Products" />
        <Empty icon={PackagePlus} title="Your shop is empty" action={<ButtonLink href="/seller/products/new">Add your first product</ButtonLink>}>
          Products go live at once. You do not have to wait for the admin.
        </Empty>
      </>
    );
  }

  return (
    <>
      <Heading title="Products" action={<ButtonLink href="/seller/products/new">Add a product</ButtonLink>} />
      <nav aria-label="Filter products" className="mb-3 flex flex-wrap gap-2">
        {[
          ["", "All"],
          ["low", "Low stock"],
          ["hidden", "Hidden"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={withQuery("/seller/products", {}, { show: value })}
            aria-current={show === value ? "page" : undefined}
            className={clsx("flex min-h-10 items-center rounded-full border px-4 text-[15px] font-semibold", show === value ? "border-navy bg-navy text-white" : "border-[#b9c3d3] text-ink hover:border-navy")}
          >
            {label} ({groups[value as keyof typeof groups].length})
          </Link>
        ))}
      </nav>
      {list.items.length === 0 && <p className="py-10 text-center text-muted">Nothing here.</p>}
      <ul className="divide-y divide-line">
        {list.items.map((product) => (
          <li key={product.id} className="grid grid-cols-[4rem_1fr] items-center gap-x-4 gap-y-3 py-4 md:grid-cols-[4rem_1fr_7rem_auto]">
            <span className="relative size-16 overflow-hidden rounded-control bg-wash">
              <Photo path={product.image_path} alt="" kind={product.category} sizes="64px" />
            </span>
            <span>
              <Link href={`/seller/products/${product.id}`} className="line-clamp-2 py-0.5 font-semibold leading-snug text-ink hover:underline">
                {product.name}
              </Link>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted">
                {categoryLabel(product.category)}
                {!product.is_active && <Badge>Hidden</Badge>}
              </span>
            </span>
            <span className="col-start-2 md:col-start-auto md:text-right">
              <span className="font-bold text-navy">{taka(product.price)}</span>
              <span className={clsx("ml-3 text-[15px] md:ml-0 md:block", product.stock === 0 ? "font-semibold text-bad" : product.stock <= 5 ? "font-semibold text-wait" : "text-muted")}>
                {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
              </span>
            </span>
            <span className="col-start-2 flex gap-2 md:col-start-auto">
              <ButtonLink href={`/seller/products/${product.id}`} look="outline" size="sm">
                Edit
              </ButtonLink>
              <ConfirmButton
                look="plain"
                action={showProduct.bind(null, product.id, !product.is_active)}
                {...(product.is_active ? { title: "Hide this product?", question: "Nobody can find or buy it until you show it again. Orders you already have stay.", confirmLabel: "Hide it", cancelLabel: "Keep it" } : {})}
              >
                {product.is_active ? "Hide" : "Show"}
              </ConfirmButton>
            </span>
          </li>
        ))}
      </ul>
      <Pagination page={list.page} pages={list.pages} href={(page) => withQuery("/seller/products", query, { page })} />
    </>
  );
}
