import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site/Blocks";
import { cards } from "@/lib/catalog";
import { img } from "@/lib/img";

export const metadata: Metadata = { title: "Shop by brand", description: "Blank apparel from the brands your team already knows, printed or embroidered with your logo." };

export default function Brands() {
  const by = new Map<string, typeof cards>();
  for (const c of cards) by.set(c.brand, [...(by.get(c.brand) ?? []), c]);
  const list = [...by].filter(([b]) => b !== "Checkered Customs").sort((a, b) => b[1].length - a[1].length);
  return (
    <Page kicker="Shop by brand" title={<>Brands you <span className="text-outline">already know</span></>} intro="Blank apparel from the brands your team already knows, printed or embroidered with your logo.">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map(([brand, items], i) => (
          <Link key={brand} href={`/shop?brand=${encodeURIComponent(brand)}`} className="reveal group relative overflow-hidden rounded-3xl border border-white/10 bg-ink-2 p-5 transition hover:border-accent">
            <div className="mb-4 flex h-24 items-end gap-2">
              {items.slice(0, 3).map((c, j) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c.handle} src={img(c.image, 200)} alt="" loading={i < 8 ? "eager" : "lazy"} className="h-full w-1/3 rounded-xl bg-paper object-cover object-top transition duration-500 group-hover:-translate-y-1" style={{ transitionDelay: `${j * 60}ms` }} />
              ))}
            </div>
            <h2 className="font-display text-2xl uppercase group-hover:text-accent">{brand}</h2>
            <p className="text-sm text-white/50">{items.length} {items.length === 1 ? "style" : "styles"} →</p>
          </Link>
        ))}
      </div>
    </Page>
  );
}
