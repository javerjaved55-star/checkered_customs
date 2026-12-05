"use client";

import Link from "next/link";
import { useState } from "react";
import { img } from "@/lib/img";
import { money } from "@/lib/money";
import type { Card, Swatch } from "@/lib/types";
import Swatches from "./Swatches";
import QuickAdd from "./QuickAdd";
import PaintSwap from "./PaintSwap";

export function PriceLine({ c }: { c: Card }) {
  return (
    <p className="text-sm text-white/70">
      From <b className="text-white">{money(c.price)}</b>
      {c.priceNote && <span className="text-white/50"> {c.priceNote}</span>}
    </p>
  );
}

export default function ProductCard({ c, eager = false }: { c: Card; eager?: boolean }) {
  const [preview, setPreviewState] = useState<Swatch | null>(null);
  const [painted, setPainted] = useState(false);
  const setPreview = (s: Swatch | null) => { if (s) setPainted(true); setPreviewState(s); };
  const src = preview?.image ?? c.image;
  const back = c.swatches[0]?.hex ?? "#f4f4f1";
  return (
    <article className="reveal group">
      <Link href={`/products/${c.handle}`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-paper">
        {painted ? (
          <PaintSwap src={img(src, 600)} splash={{ hex: preview?.hex ?? back, x: 20, y: 105 }} alt={c.title} className="absolute inset-0 transition duration-500 group-hover:scale-105" imgClassName="object-cover object-top" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(src, 600)} alt={c.title} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
          {c.brand}
        </span>
        {preview && <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] text-ink">{preview.name}</span>}
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="line-clamp-2 text-[15px] font-medium leading-snug">
            <Link href={`/products/${c.handle}`} className="hover:text-accent">{c.title}</Link>
          </h3>
          <PriceLine c={c} />
          <Swatches swatches={c.swatches} total={c.colorCount} onPreview={setPreview} />
        </div>
        <QuickAdd c={c} />
      </div>
    </article>
  );
}
