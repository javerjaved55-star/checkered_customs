import Link from "next/link";
import { store } from "@/lib/config";
import { img } from "@/lib/img";
import Reveal from "./Reveal";

export function Collections({ items }: { items: { key: string; name: string; count: number; cover: string | null }[] }) {
  return (
    <section className="bg-ink px-5 py-24 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">Shop by category</p>
        <h2 className="mb-10 font-display text-4xl uppercase md:text-6xl">What are we making?</h2>
        <Reveal className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((c, i) => (
            <Link
              key={c.key}
              href={`/shop?c=${c.key}`}
              className={`reveal group relative overflow-hidden rounded-3xl bg-paper ${i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(c.cover, i === 0 ? 1000 : 600)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_20%] transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/90 to-transparent p-5 pt-16">
                <h3 className={`font-display uppercase leading-none text-white ${i === 0 ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"}`}>{c.name}</h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink transition group-hover:bg-accent">{c.count}</span>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

const steps = [
  ["Pick it", "Choose a product online, or send us your idea and artwork."],
  ["Brand it", "Add your logo in the design studio, or ask us for a quote."],
  ["Get it", "Printed or embroidered in our shop, then picked up or shipped."],
];

export function HowItWorks() {
  return (
    <section className="bg-ink-2 px-5 py-24 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">How it works</p>
        <h2 className="mb-12 font-display text-4xl uppercase md:text-6xl">Three steps to your merch</h2>
        <Reveal className="grid gap-4 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t} className="reveal rounded-3xl border border-white/10 p-8">
              <p className="font-display text-6xl text-accent">0{i + 1}</p>
              <h3 className="mt-4 font-display text-3xl uppercase">{t}</h3>
              <p className="mt-2 text-white/65">{d}</p>
            </div>
          ))}
        </Reveal>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href={store.links.studio} className="btn-primary">Open the design studio</a>
          <a href={store.links.quote} className="btn-ghost">Get a quote</a>
        </div>
      </div>
    </section>
  );
}

export function Industries() {
  return (
    <section className="bg-ink px-5 py-24 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-accent">Ready-made bundles</p>
            <h2 className="font-display text-4xl uppercase md:text-6xl">Kits for your crew</h2>
            <p className="mt-3 max-w-xl text-white/65">Pick colours and sizes, upload your logo once.</p>
          </div>
          <a href={store.links.bundles} className="btn-ghost self-start md:self-auto">All bundles →</a>
        </div>
        <Reveal className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {store.industries.map((i) => (
            <a key={i.name} href={i.href} className="reveal group flex aspect-[4/3] flex-col justify-between rounded-3xl border border-white/10 p-5 transition hover:border-accent hover:bg-white/[0.03]">
              <span className="checker-badge" aria-hidden />
              <span className="font-display text-2xl uppercase leading-none transition group-hover:text-accent md:text-3xl">{i.name} →</span>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
