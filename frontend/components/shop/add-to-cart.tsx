"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button, buttonClass } from "@/components/ui/button";
import { addToCart } from "@/lib/actions/cart";
import { Quantity } from "./quantity";
import Link from "next/link";

interface Props {
  productId: string;
  stock: number;
  loggedIn: boolean;
  bar?: boolean;
}

export function AddToCart({ productId, stock, loggedIn, bar }: Props) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [busy, start] = useTransition();

  if (stock === 0) {
    return (
      <Button size="lg" className={bar ? "flex-1" : "w-full"} disabled>
        Out of stock
      </Button>
    );
  }

  if (!loggedIn) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/shop/${productId}`)}`} className={buttonClass("sun", "lg", bar ? "flex-1" : "w-full")}>
        Log in to buy
      </Link>
    );
  }

  function add() {
    start(async () => {
      const result = await addToCart(productId, quantity);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
      setQuantity(1);
      toast.success(result.message, { action: { label: "View cart", onClick: () => router.push("/cart") } });
    });
  }

  return (
    <div className={bar ? "flex flex-1 items-center gap-3" : "flex items-center gap-3"}>
      {!bar && <Quantity value={quantity} max={stock} onChange={setQuantity} disabled={busy} size="lg" />}
      <Button look="sun" size="lg" className="flex-1" busy={busy} busyText="Adding" onClick={add}>
        {added ? <Check className="size-5" aria-hidden /> : <ShoppingCart className="size-5" aria-hidden />}
        {added ? "Added" : "Add to cart"}
      </Button>
    </div>
  );
}
