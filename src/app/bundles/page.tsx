import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, Page, Steps } from "@/components/site/Blocks";
import { bundles } from "@/lib/content";
import { getProduct } from "@/lib/catalog";
import { img } from "@/lib/img";

export const metadata: Metadata = { title: "Bundles", description: "Ready-made sets by industry. Pick colours and sizes, upload your logo once and see your total." };

export default function Bundles() {
  return (
    <Page kicker="Bundles" title={<>Kits for <span className="text-outline">your crew</span></>} intro="Ready-made sets by industry. Pick a bundle, choose colours and sizes, upload your logo once and see your total.">
      <Steps items={[{ t: "Pick a bundle", d: "Five ready-made kits." }, { t: "Colours & sizes", d: "Per item, for your whole group." }, { t: "Upload your logo", d: "Once, for every item." }, { t: "Add to cart", d: "Free proof before we print." }]} />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {bundles.map((b) => (
          <Link key={b.slug} href={`/bundles/${b.slug}`} className="reveal group overflow-hidden rounded-[2rem] border border-white/10 bg-ink-2 transition hover:border-accent">
            <div className="grid grid-cols-3 gap-1 bg-paper p-1">
              {b.items.map((it, i) => {
                const p = getProduct(it.handle);
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={it.handle} src={img(p?.images[0]?.src, 300)} alt={it.label} className="aspect-[3/4] w-full rounded-xl object-cover object-top transition duration-500 group-hover:-translate-y-1" style={{ transitionDelay: `${i * 70}ms` }} />
                );
              })}
            </div>
            <div className="p-6">
              <h2 className="font-display text-3xl uppercase leading-none group-hover:text-accent">{b.name}</h2>
              <p className="mt-2 text-white/60">{b.blurb}</p>
              <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-accent">Build this bundle →</p>
            </div>
          </Link>
        ))}
      </div>
      <CtaBand title="Want something different?" text="Tell us your crew, products and logo and we'll put together a custom kit." />
    </Page>
  );
}
