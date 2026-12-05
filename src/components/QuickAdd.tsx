"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { img } from "@/lib/img";
import type { Card } from "@/lib/types";

// One-tap add only when there is nothing to choose; otherwise open the product.
export default function QuickAdd({ c }: { c: Card }) {
  const { add } = useCart();
  const cls = "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-ink text-lg transition hover:scale-110 hover:bg-accent";
  if (!c.quick) {
    return <Link href={`/products/${c.handle}`} className={cls} aria-label={`View ${c.title}`}>→</Link>;
  }
  const q = c.quick;
  return (
    <button
      className={cls}
      aria-label={`Add ${c.title} to cart`}
      onClick={() => add({ variantId: q.variantId, handle: c.handle, title: c.title, variantTitle: q.title, price: q.price, image: img(c.image, 300) })}
    >
      +
    </button>
  );
}
