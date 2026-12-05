import Link from "next/link";
import { img } from "@/lib/catalog";
import { money } from "@/lib/money";
import type { Product } from "@/lib/types";
import QuickAdd from "./QuickAdd";

export default function ProductCard({ p, eager = false }: { p: Product; eager?: boolean }) {
  return (
    <article className="reveal group">
      <Link href={`/products/${p.handle}`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(p.images[0]?.src ?? "", 700)} alt={p.images[0]?.alt ?? p.title} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        {p.images[1] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(p.images[1].src, 700)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {p.compareAtPrice && <span className="tag bg-accent text-ink">Sale</span>}
          {!p.available && <span className="tag bg-white/90 text-ink">Sold out</span>}
          {p.sample && <span className="tag bg-white/10">Sample</span>}
        </div>
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium"><Link href={`/products/${p.handle}`} className="hover:text-accent">{p.title}</Link></h3>
          <p className="text-sm text-white/60">
            {p.variants.length > 1 && p.variants.some((v) => v.price !== p.price) ? "From " : ""}
            {money(p.price)} {p.compareAtPrice && <s className="text-white/35">{money(p.compareAtPrice)}</s>}
          </p>
        </div>
        <QuickAdd product={p} />
      </div>
    </article>
  );
}
