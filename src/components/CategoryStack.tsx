"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { img } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Cat = { name: string; count: number; cover: Product };

// Sticky cards that stack and shrink behind each other as you scroll.
export default function CategoryStack({ cats }: { cats: Cat[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".cat-card");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.to(card.firstElementChild, {
          scale: 0.88,
          rotateX: 12,
          filter: "brightness(0.6)",
          ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 12%", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".cat-img").forEach((el) => {
        gsap.fromTo(el, { yPercent: -12 }, { yPercent: 12, ease: "none", scrollTrigger: { trigger: el, scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  if (cats.length < 2) return null;

  return (
    <section ref={root} className="relative bg-ink px-5 py-32 md:px-10">
      <div className="mx-auto max-w-[1600px]">
        <p className="text-xs uppercase tracking-[0.4em] text-accent">Shop by category</p>
        <h2 className="mb-16 font-display text-5xl uppercase md:text-8xl">Find your lane</h2>
        {cats.map((c, i) => (
          <div key={c.name} className="cat-card sticky mb-10 [perspective:1200px]" style={{ top: `calc(12vh + ${i * 24}px)` }}>
            <Link
              href={`/shop?type=${encodeURIComponent(c.name)}`}
              className="group relative flex h-[70vh] origin-top overflow-hidden rounded-[2rem] border border-white/10 bg-ink-2 will-change-transform"
            >
              <div className="absolute inset-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(c.cover.images[0]?.src ?? "", 1600)} alt="" className="cat-img h-[124%] w-full -translate-y-[12%] object-cover opacity-60 transition duration-700 group-hover:opacity-80" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
              <div className="relative mt-auto flex w-full items-end justify-between p-8 md:p-14">
                <div>
                  <p className="font-display text-2xl text-white/40">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="font-display text-6xl uppercase leading-none md:text-[9vw]">{c.name}</h3>
                </div>
                <span className="mb-3 flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-semibold uppercase tracking-widest text-ink transition group-hover:bg-accent">
                  {c.count} {c.count === 1 ? "item" : "items"} →
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
