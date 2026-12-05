"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/gsap";
import { img } from "@/lib/img";
import type { Card, Swatch } from "@/lib/types";
import Swatches from "./Swatches";
import { PriceLine } from "./ProductCard";

function GalleryCard({ c, eager }: { c: Card; eager: boolean }) {
  const [preview, setPreview] = useState<Swatch | null>(null);
  return (
    <article className="g-card relative w-[68vw] max-w-[300px] shrink-0 snap-center">
      <div className="g-inner will-change-transform">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-ink-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]">
          <Link href={`/products/${c.handle}`} className="group relative block aspect-[4/5] overflow-hidden bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img(preview?.image ?? c.image, 700)}
              alt={c.title}
              loading={eager ? "eager" : "lazy"}
              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
            />
            <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">{c.brand}</span>
          </Link>
          <div className="space-y-1.5 p-5">
            <h3 className="truncate text-lg font-medium">{c.title}</h3>
            <PriceLine c={c} />
            <Swatches swatches={c.swatches} total={c.colorCount} onPreview={setPreview} />
          </div>
        </div>
      </div>
    </article>
  );
}

// Pinned section: scrolling down slides the row sideways; cards turn gently toward the centre.
export default function Gallery3D({ items, title, kicker, moreHref = "/shop" }: { items: Card[]; title: string; kicker: string; moreHref?: string }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [native, setNative] = useState(false);

  useEffect(() => {
    if (reducedMotion()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fall back to a swipeable row
      setNative(true);
      return;
    }
    const sec = section.current!;
    const tr = track.current!;
    const inners = Array.from(tr.querySelectorAll<HTMLElement>(".g-inner"));
    const cardsEls = inners.map((el) => el.parentElement as HTMLElement);

    // Transform + opacity only: both stay on the GPU, so the effect holds 60fps.
    const shape = () => {
      const mid = window.innerWidth / 2;
      cardsEls.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const d = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - mid) / window.innerWidth);
        const a = Math.abs(d);
        inners[i].style.transform = `perspective(1200px) translateZ(${-a * 180}px) rotateY(${-d * 28}deg)`;
        inners[i].style.opacity = String(1 - a * 0.35);
      });
    };

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, tr.scrollWidth - window.innerWidth);
      gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => `+=${distance() * 0.8}`,
          scrub: 0.4,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            shape();
            if (bar.current) bar.current.style.transform = `scaleX(${st.progress})`;
          },
          onRefresh: shape,
        },
      });
    }, sec);
    shape();
    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section ref={section} className="relative flex h-svh flex-col justify-center overflow-hidden bg-ink py-20">
      <div className="mx-auto mb-8 flex w-full max-w-[1500px] items-end justify-between px-5 md:px-10">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-accent">{kicker}</p>
          <h2 className="font-display text-4xl uppercase md:text-6xl">{title}</h2>
        </div>
        <Link href={moreHref} className="btn-ghost hidden md:inline-flex">View all →</Link>
      </div>

      <div ref={track} className={`flex w-max gap-6 px-5 md:gap-10 md:px-[max(2.5rem,calc(50vw-150px))] ${native ? "w-full snap-x snap-mandatory overflow-x-auto" : ""}`}>
        {items.map((c, i) => <GalleryCard key={c.handle} c={c} eager={i < 4} />)}
        <Link href={moreHref} className="flex w-[60vw] max-w-[280px] shrink-0 snap-center items-center justify-center">
          <span className="grid aspect-square w-full place-items-center rounded-full border border-dashed border-white/25 text-center font-display text-3xl uppercase transition hover:border-accent hover:text-accent">
            <span>See all<br />products →</span>
          </span>
        </Link>
      </div>

      <div className="mx-auto mt-10 h-px w-[calc(100%-2.5rem)] max-w-[1500px] bg-white/10 md:w-[calc(100%-5rem)]">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </section>
  );
}
