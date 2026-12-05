"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { store } from "@/lib/config";
import { img } from "@/lib/img";
import type { Card } from "@/lib/types";

// Short entrance, light mouse parallax and scroll drift. The cards are flat layers with a
// fixed stacking order (no shared 3D space), so they can never slice through each other.
const CARDS = [
  { pos: "left-[20%] top-[2%] h-[64%] w-[58%] z-20", tilt: "rotate-0", depth: 18 }, // hero product, middle layer
  { pos: "left-0 top-[44%] h-[46%] w-[40%] z-10", tilt: "-rotate-6", depth: 10 }, // behind, bottom left
  { pos: "right-0 top-[50%] h-[44%] w-[38%] z-30", tilt: "rotate-[5deg]", depth: 30 }, // in front, bottom right
];

export default function Hero({ featured, total }: { featured: Card[]; total: number }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".h-in", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 });
      gsap.from(".h-card", { y: 70, opacity: 0, scale: 0.9, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.15 });
      gsap.to(".h-stage", { yPercent: -8, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    const layers = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-depth]"));
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      layers.forEach((el) => {
        const d = Number(el.dataset.depth);
        gsap.to(el, { x: x * d, y: y * d, duration: 0.9, ease: "power2.out" });
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden bg-ink pt-28 md:pt-24">
      <div className="checker-floor" aria-hidden />
      <div className="relative mx-auto grid max-w-[1500px] items-center gap-10 px-5 pb-10 md:min-h-[calc(100svh-6rem)] md:grid-cols-[1.05fr_1fr] md:px-10 md:pb-16">
        <div>
          <p className="h-in mb-4 text-xs uppercase tracking-[0.35em] text-accent">{store.location}</p>
          <h1 className="h-in font-display text-[15vw] uppercase leading-[0.86] md:text-[7.2vw]">
            Your logo.<br />
            <span className="text-outline">On anything.</span>
          </h1>
          <p className="h-in mt-6 max-w-lg text-lg text-white/70">{store.tagline}</p>
          <div className="h-in mt-8 flex flex-wrap gap-3">
            <Link href="/customize" className="btn-primary">Start designing</Link>
            <Link href="/shop" className="btn-ghost">Shop {total} products</Link>
          </div>
        </div>

        <div className="h-stage relative mx-auto aspect-[1/0.92] w-full max-w-[560px]">
          {CARDS.map((c, i) => {
            const p = featured[i];
            if (!p) return null;
            return (
              <div key={p.handle} className={`absolute ${c.pos}`}>
                <div data-depth={c.depth} className="h-full w-full">
                  <div className={`h-card h-full w-full ${c.tilt}`}>
                    <Link
                      href={`/products/${p.handle}`}
                      className="block h-full w-full overflow-hidden rounded-3xl bg-paper shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)] ring-4 ring-ink transition-transform duration-300 hover:-translate-y-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(p.image, 700)} alt={p.title} className="h-full w-full object-cover object-top" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
