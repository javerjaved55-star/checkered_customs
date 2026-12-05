"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/gsap";
import { img } from "@/lib/catalog";
import { money } from "@/lib/money";
import type { Product } from "@/lib/types";
import QuickAdd from "./QuickAdd";

export default function Gallery3D({ products, title = "The Collection" }: { products: Product[]; title?: string }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (reducedMotion()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- switch to a native scroller for reduced motion
      setStill(true);
      return;
    }
    const sec = section.current!;
    const tr = track.current!;
    const cards = Array.from(tr.querySelectorAll<HTMLElement>(".g-card"));

    // Coverflow: each card turns, recedes and dims by its distance from the screen centre.
    const shape = () => {
      const mid = window.innerWidth / 2;
      let best = 0, bestD = Infinity;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const d = (r.left + r.width / 2 - mid) / window.innerWidth; // -1 .. 1
        const a = Math.abs(d);
        if (a < bestD) { bestD = a; best = i; }
        const inner = card.firstElementChild as HTMLElement;
        inner.style.transform = `translateZ(${-a * 520}px) rotateY(${gsap.utils.clamp(-55, 55, -d * 70)}deg) scale(${1 - Math.min(a, 1) * 0.12})`;
        inner.style.filter = `brightness(${1 - Math.min(a, 1) * 0.55})`;
        card.style.zIndex = String(100 - Math.round(a * 100));
      });
      setActive(best);
    };

    const ctx = gsap.context(() => {
      const distance = () => tr.scrollWidth - window.innerWidth;
      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.8,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
        },
      });
      gsap.to(".g-bgtext", {
        xPercent: -35,
        ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${distance()}`, scrub: true },
      });
    }, sec);

    gsap.ticker.add(shape);
    shape();
    return () => {
      gsap.ticker.remove(shape);
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  // Pointer tilt on the hovered card, layered on top of the coverflow transform.
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const t = e.currentTarget.querySelector<HTMLElement>(".g-tilt");
    if (!t) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    t.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    t.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    t.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    const t = e.currentTarget.querySelector<HTMLElement>(".g-tilt");
    if (t) t.style.transform = "";
  };

  return (
    <section id="collection" ref={section} className="relative h-svh overflow-hidden bg-ink">
      <p className="g-bgtext pointer-events-none absolute left-[5vw] top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[28vw] uppercase leading-none text-white/[0.035]" aria-hidden>
        {title} — {title}
      </p>

      <div className="absolute inset-x-0 top-24 z-20 mx-auto flex max-w-[1600px] items-end justify-between px-5 md:px-10">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Scroll to browse</p>
          <h2 className="font-display text-4xl uppercase md:text-7xl">{title}</h2>
        </div>
        <p className="whitespace-nowrap font-display text-3xl tabular-nums md:text-6xl">
          {String(active + 1).padStart(2, "0")}
          <span className="text-white/30"> / {String(products.length).padStart(2, "0")}</span>
        </p>
      </div>

      <div
        ref={track}
        className={`relative z-10 flex h-full items-center gap-[6vw] px-[calc(50vw-min(36vw,190px))] pt-20 [perspective:1400px] ${
          still ? "snap-x snap-mandatory overflow-x-auto" : ""
        }`}
      >
        {products.map((p, i) => (
          <article key={p.handle} className="g-card relative w-[72vw] max-w-[380px] shrink-0 snap-center [transform-style:preserve-3d]" onPointerMove={tilt} onPointerLeave={untilt}>
            <div className="will-change-transform [transform-style:preserve-3d] transition-[filter] duration-300">
              <div className="g-tilt group relative overflow-hidden rounded-3xl border border-white/10 bg-ink-2 transition-transform duration-300 ease-out">
                <Link href={`/products/${p.handle}`} className="block">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img(p.images[0]?.src ?? "", 800)} alt={p.images[0]?.alt ?? p.title} loading={i < 4 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-110 group-hover:opacity-0" />
                    {p.images[1] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img(p.images[1].src, 800)} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100" />
                    )}
                    <div className="glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="absolute left-4 top-4 flex gap-2">
                      {p.compareAtPrice && <span className="tag bg-accent text-ink">Sale</span>}
                      {!p.available && <span className="tag bg-white/90 text-ink">Sold out</span>}
                      {p.sample && <span className="tag bg-white/10">Sample</span>}
                    </div>
                  </div>
                </Link>
                <div className="flex items-center justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-white/40">{p.type || p.vendor}</p>
                    <h3 className="truncate text-lg font-medium">{p.title}</h3>
                    <p className="text-white/80">
                      {money(p.price)}{" "}
                      {p.compareAtPrice && <s className="text-sm text-white/40">{money(p.compareAtPrice)}</s>}
                    </p>
                  </div>
                  <QuickAdd product={p} />
                </div>
              </div>
            </div>
          </article>
        ))}
        <Link href="/shop" className="g-card flex w-[60vw] max-w-[320px] shrink-0 snap-center items-center justify-center">
          <span className="grid aspect-square w-full place-items-center rounded-full border border-dashed border-white/25 text-center font-display text-4xl uppercase transition hover:border-accent hover:text-accent">
            <span>See all<br />products →</span>
          </span>
        </Link>
      </div>

      <div className="absolute inset-x-5 bottom-8 z-20 mx-auto h-px max-w-[1600px] bg-white/10 md:inset-x-10">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </section>
  );
}
