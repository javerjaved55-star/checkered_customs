import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, Faq, H2, Page, Steps } from "@/components/site/Blocks";
import { faq, services, steps } from "@/lib/content";
import { store } from "@/lib/config";

export const metadata: Metadata = { title: "Services", description: "Screen printing, embroidery, contract printing, wholesale, design help and rush orders." };

export default function Services() {
  return (
    <Page
      kicker="Services"
      title={<>Our <span className="text-outline">services</span></>}
      intro="Printing and embroidery for teams, crews, businesses and brands, done in our shop in the St. Louis area. Free logo cleanup and a proof before we print."
      actions={<><Link href="/quote" className="btn-primary">Get a quote</Link><Link href="/customize" className="btn-ghost">Open design studio</Link></>}
    >
      <nav className="sticky top-16 z-30 -mx-5 mb-4 flex gap-2 overflow-x-auto bg-ink/90 px-5 py-3 backdrop-blur md:mx-0 md:px-0">
        {services.map((s) => <a key={s.id} href={`#${s.id}`} className="chip shrink-0">{s.name.split(",")[0]}</a>)}
      </nav>
      <H2 kicker="How it works">From logo to finished merch</H2>
      <Steps items={steps} />
      <div className="mt-16 space-y-5">
        {services.map((s, i) => (
          <article key={s.id} id={s.id} className="reveal scroll-mt-32 grid gap-8 rounded-[2rem] border border-white/10 bg-ink-2 p-6 md:grid-cols-[1.1fr_1fr] md:p-10">
            <div>
              <p className="font-display text-2xl text-accent">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 font-display text-4xl uppercase md:text-5xl">{s.name}</h3>
              <p className="mt-4 text-lg text-white/70">{s.blurb}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {s.cta.map((c, j) => <Link key={c.href} href={c.href} className={j ? "btn-ghost" : "btn-primary"}>{c.label}</Link>)}
              </div>
            </div>
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">What&apos;s included</p>
                <ul className="space-y-2">{s.included.map((x) => <li key={x} className="flex gap-3 text-white/80"><span className="text-accent">✓</span>{x}</li>)}</ul>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-4"><p className="text-xs uppercase tracking-widest text-white/45">Ideal for</p><p className="mt-1">{s.ideal}</p></div>
                <div className="rounded-2xl bg-white/5 p-4"><p className="text-xs uppercase tracking-widest text-white/45">Typical products</p><p className="mt-1">{s.products}</p></div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <H2 kicker="Shop by industry">Ready-made bundles</H2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {store.industries.map((b) => (
          <Link key={b.name} href={b.href} className="group flex aspect-[4/3] flex-col justify-between rounded-3xl border border-white/10 p-5 transition hover:border-accent">
            <span className="checker-badge" aria-hidden />
            <span className="font-display text-2xl uppercase group-hover:text-accent">{b.name} →</span>
          </Link>
        ))}
      </div>
      <H2 kicker="Questions">Good to know</H2>
      <Faq items={faq} />
      <CtaBand />
    </Page>
  );
}
