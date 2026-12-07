import Link from "next/link";
import { store } from "@/lib/config";
import Footer from "../Footer";

export function Page({ kicker, title, intro, children, actions }: { kicker: string; title: React.ReactNode; intro?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <>
      <section className="relative overflow-hidden bg-ink px-5 pb-12 pt-32 md:px-10 md:pt-40">
        <div className="checker-floor opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-[1300px]">
          <p className="rise text-xs uppercase tracking-[0.35em] text-accent">{kicker}</p>
          <h1 className="rise mt-3 max-w-5xl font-display text-5xl uppercase leading-[0.9] md:text-8xl" style={{ animationDelay: "60ms" }}>{title}</h1>
          {intro && <p className="rise mt-6 max-w-2xl text-lg text-white/70" style={{ animationDelay: "120ms" }}>{intro}</p>}
          {actions && <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>{actions}</div>}
        </div>
      </section>
      <div className="bg-ink px-5 pb-24 md:px-10">
        <div className="mx-auto max-w-[1300px]">{children}</div>
      </div>
      <Footer />
    </>
  );
}

export function H2({ kicker, children }: { kicker?: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 mt-20">
      {kicker && <p className="text-xs uppercase tracking-[0.35em] text-accent">{kicker}</p>}
      <h2 className="font-display text-4xl uppercase md:text-6xl">{children}</h2>
    </div>
  );
}

export function Steps({ items }: { items: { t: string; d: string }[] }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((s, i) => (
        <div key={s.t} className="reveal rounded-3xl border border-white/10 p-6">
          <p className="font-display text-5xl text-accent">0{i + 1}</p>
          <h3 className="mt-3 font-display text-2xl uppercase">{s.t}</h3>
          <p className="mt-1 text-white/65">{s.d}</p>
        </div>
      ))}
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-white/10 rounded-3xl border border-white/10">
      {items.map((f) => (
        <details key={f.q} className="faq group p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
            {f.q}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/5 transition group-open:rotate-45 group-open:bg-accent group-open:text-ink">+</span>
          </summary>
          <p className="mt-3 text-white/65">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function ContactCard() {
  const c = store.contact;
  const rows = [
    { k: "Call or text", v: c.phone, href: c.phoneHref },
    { k: "Email", v: c.email, href: `mailto:${c.email}` },
    { k: "Shop", v: c.address.join(", "), href: c.mapHref },
    { k: "Instagram", v: c.instagram, href: c.instagramHref },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {rows.map((r) => (
        <li key={r.k}>
          <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group block rounded-3xl border border-white/10 p-5 transition hover:border-accent">
            <span className="block text-xs uppercase tracking-widest text-white/45">{r.k}</span>
            <span className="mt-1 block font-semibold group-hover:text-accent">{r.v}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function CtaBand({ title = "Tell us what you need", text = "Send your products, quantities and logo and we'll come back with a quote and a proof." }: { title?: string; text?: string }) {
  return (
    <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-accent p-8 text-ink md:flex-row md:items-center md:p-12">
      <div>
        <h2 className="font-display text-4xl uppercase md:text-5xl">{title}</h2>
        <p className="mt-2 max-w-xl text-ink/75">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/quote" className="rounded-full bg-ink px-6 py-3.5 text-sm font-bold uppercase tracking-widest text-white transition hover:-translate-y-0.5">Get a quote</Link>
        <Link href="/customize" className="rounded-full border-2 border-ink px-6 py-3 text-sm font-bold uppercase tracking-widest transition hover:-translate-y-0.5">Design studio</Link>
      </div>
    </div>
  );
}
