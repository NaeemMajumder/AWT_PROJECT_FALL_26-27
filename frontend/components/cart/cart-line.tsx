"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/photo";
import { Quantity } from "@/components/shop/quantity";
import { addToCart, changeQuantity, removeFromCart } from "@/lib/actions/cart";
import { taka } from "@/lib/format";
import type { CartItem } from "@/types/api";

export function CartLine({ item }: { item: CartItem }) {
  const [busy, start] = useTransition();
  const [quantity, setQuantity] = useOptimistic(item.quantity);
  const { product } = item;
  const problem = !product.is_active ? "Not sold any more. Remove it to go on." : product.stock === 0 ? "Out of stock. Remove it to go on." : quantity > product.stock ? `Only ${product.stock} left. Lower the number to go on.` : null;

  function change(next: number) {
    start(async () => {
      setQuantity(next);
      const result = await changeQuantity(item.id, next);
      if (!result.ok) toast.error(result.error);
    });
  }

  function remove() {
    start(async () => {
      const result = await removeFromCart(item.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      // Taking something out by mistake is easy, so there is a way back
      toast(`${product.name} removed`, {
        action: product.is_active && product.stock > 0 ? { label: "Undo", onClick: () => void addToCart(product.id, Math.min(item.quantity, product.stock)) } : undefined,
      });
    });
  }

  return (
    <li className={`grid grid-cols-[5.5rem_1fr] gap-x-4 py-5 transition-opacity sm:grid-cols-[7rem_1fr_auto] ${busy ? "opacity-60" : ""}`}>
      <Link href={`/shop/${product.id}`} className="relative aspect-square overflow-hidden rounded-control bg-wash" tabIndex={-1} aria-hidden>
        <Photo path={product.image_path} alt="" kind={product.category} sizes="112px" />
      </Link>
      <div className="flex flex-col">
        <h2 className="font-semibold leading-snug">
          <Link href={`/shop/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h2>
        <p className="mt-0.5 text-[15px] text-muted">{taka(product.price)} each</p>
        {problem ? <p className="mt-1.5 text-[15px] font-semibold text-bad">{problem}</p> : product.stock <= 5 && <p className="mt-1.5 text-[15px] font-semibold text-wait">Only {product.stock} left</p>}
        <div className="mt-auto flex items-center gap-2 pt-3">
          <Quantity value={quantity} max={Math.max(product.stock, 1)} onChange={change} disabled={busy || !product.is_active} label={`Quantity of ${product.name}`} />
          <button type="button" onClick={remove} disabled={busy} aria-label={`Remove ${product.name}`} className="grid size-10 place-items-center rounded-control text-muted hover:bg-bad-soft hover:text-bad">
            <Trash2 className="size-5" />
          </button>
        </div>
      </div>
      <p className="col-start-2 mt-2 text-lg font-bold text-navy sm:col-start-3 sm:mt-0 sm:text-right">{taka(Number(product.price) * quantity)}</p>
    </li>
  );
}
