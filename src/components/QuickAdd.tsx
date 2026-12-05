"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { img } from "@/lib/catalog";
import type { Product } from "@/lib/types";

// One-click add for single-variant products; otherwise jump to the product to pick options.
export default function QuickAdd({ product: p }: { product: Product }) {
  const { add } = useCart();
  if (!p.available) return null;
  const single = p.variants.length === 1;
  const cls = "grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink text-xl transition hover:scale-110 hover:bg-accent";
  if (!single) {
    return <Link href={`/products/${p.handle}`} className={cls} aria-label={`Choose options for ${p.title}`}>+</Link>;
  }
  const v = p.variants[0];
  return (
    <button
      className={cls}
      aria-label={`Add ${p.title} to cart`}
      onClick={() => add({ variantId: v.id, handle: p.handle, title: p.title, variantTitle: v.title, price: v.price, image: img(v.image ?? p.images[0]?.src ?? "", 300) })}
    >
      +
    </button>
  );
}
