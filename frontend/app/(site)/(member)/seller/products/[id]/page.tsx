import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditProductForm } from "@/components/forms/product-form";
import { Photo } from "@/components/photo";
import { getProduct } from "@/lib/catalog";
import { categoryLabel } from "@/lib/constants";
import { requireSeller } from "@/lib/session";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/seller/products/[id]">) {
  const [profile, product] = await Promise.all([requireSeller(), getProduct((await params).id)]);
  if (!product || product.seller_id !== profile.user_id) notFound();
  return (
    <>
      <p className="mb-3">
        <Link href="/seller/products" className="text-link">
          All products
        </Link>
      </p>
      <header className="mb-8 flex items-center gap-5">
        <span className="relative size-24 shrink-0 overflow-hidden rounded-photo bg-wash">
          <Photo path={product.image_path} alt="" kind={product.category} sizes="96px" />
        </span>
        <div>
          <h1 className="page-title">{product.name}</h1>
          <p className="mt-1 text-muted">{categoryLabel(product.category)}. The photo and category can not be changed later.</p>
        </div>
      </header>
      <EditProductForm product={product} />
    </>
  );
}
