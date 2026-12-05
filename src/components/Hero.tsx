"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { store } from "@/lib/config";
import { img } from "@/lib/img";
import type { Card } from "@/lib/types";

// Short entrance, gentle mouse tilt, light parallax on scroll. No pinning.
export default function Hero({ featured, total }: { featured: Card[]; total: number }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".h-in", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 });
      gsap.from(".h-card", { y: 60, opacity: 0, rotateY: -20, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.15 });
      gsap.to(".h-stage", { yPercent: -10, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      gsap.to(stage.current, { rotateY: x * 10, rotateX: -y * 8, duration: 0.8, ease: "power2.out" });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  const [a, b, c] = featured;
  const card = (p: Card | undefined, cls: string) =>
    p && (
      <Link href={`/products/${p.handle}`} className={`h-card absolute overflow-hidden rounded-3xl bg-paper shadow-[0_40px_80px_-25px_rgba(0,0,0,.85)] transition-transform duration-300 hover:scale-[1.03] ${cls}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(p.image, 700)} alt={p.title} className="h-full w-full object-cover object-top" />
      </Link>
    );

  return (
    <section ref={root} className="relative overflow-hidden bg-ink pt-28 md:pt-24">
      <div className="checker-floor" aria-hidden />
      <div className="relative mx-auto grid min-h-[calc(100svh-6rem)] max-w-[1500px] items-center gap-10 px-5 pb-16 md:grid-cols-[1.05fr_1fr] md:px-10">
        <div>
          <p className="h-in mb-4 text-xs uppercase tracking-[0.35em] text-accent">{store.location}</p>
          <h1 className="h-in font-display text-[15vw] uppercase leading-[0.86] md:text-[7.2vw]">
            Your logo.<br />
            <span className="text-outline">On anything.</span>
          </h1>
          <p className="h-in mt-6 max-w-lg text-lg text-white/70">{store.tagline}</p>
          <div className="h-in mt-8 flex flex-wrap gap-3">
            <a href={store.links.studio} className="btn-primary">Start designing</a>
            <Link href="/shop" className="btn-ghost">Shop {total} products</Link>
          </div>
        </div>

        <div className="h-stage relative mx-auto aspect-square w-full max-w-[560px] [perspective:1200px]">
          <div ref={stage} className="relative h-full w-full [transform-style:preserve-3d]">
            {card(a, "left-[18%] top-[6%] z-20 h-[62%] w-[62%] [transform:translateZ(60px)]")}
            {card(b, "left-0 top-[46%] z-10 h-[42%] w-[42%] -rotate-6 [transform:translateZ(20px)]")}
            {card(c, "right-0 top-[52%] z-30 h-[40%] w-[40%] rotate-6 [transform:translateZ(90px)]")}
          </div>
        </div>
      </div>
    </section>
  );
}
