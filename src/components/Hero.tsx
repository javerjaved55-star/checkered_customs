"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";
import { store } from "@/lib/config";
import { img } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export default function Hero({ featured }: { featured: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      // Intro: letters rise in, products drop onto the floor.
      gsap.from(".hero-char", { yPercent: 110, rotate: 8, duration: 1.1, ease: "expo.out", stagger: 0.035, delay: 0.1 });
      gsap.from(".hero-card", { y: 160, rotateX: -40, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.35 });
      gsap.from(".hero-fade", { y: 20, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.8 });
      if (reducedMotion()) return;

      // Scroll: pin the hero, drive the checkered floor forward, split the headline, fan the cards out.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=120%", scrub: 1, pin: true },
      });
      tl.to(".hero-floor", { backgroundPositionY: "+=900px", ease: "none" }, 0)
        .to(".hero-word-0", { xPercent: -60, opacity: 0, ease: "power1.in" }, 0)
        .to(".hero-word-1", { xPercent: 60, opacity: 0, ease: "power1.in" }, 0)
        .to(".hero-fade", { opacity: 0, y: -40 }, 0)
        .to(".hero-card", { z: 420, y: (i) => (i - 1) * 40, x: (i) => (i - 1) * 380, rotateY: (i) => (i - 1) * -25, ease: "power2.in" }, 0)
        .to(".hero-card", { opacity: 0, duration: 0.25 }, 0.75)
        .to(".hero-next", { opacity: 1, scale: 1, ease: "power2.out", duration: 0.35 }, 0.6);
    }, el);

    // Mouse parallax on the product stage.
    const move = (e: PointerEvent) => {
      if (reducedMotion()) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      gsap.to(stage.current, { rotateY: x * 14, rotateX: -y * 10, duration: 1.2, ease: "power3.out" });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-ink">
      <div className="hero-floor checker-floor" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_10%,#0a0a0a_70%)]" aria-hidden />

      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-6 px-5 pt-16 text-center md:gap-8" style={{ perspective: "1200px" }}>
        <div>
          <p className="hero-fade mb-3 text-[10px] uppercase tracking-[0.5em] text-accent md:text-xs">New season · Now live</p>
          <h1 className="font-display leading-[0.85] uppercase">
            {store.heroLine.map((word, w) => (
              <span key={word} className={`hero-word-${w} block overflow-hidden text-[17vw] md:text-[9.5vw] ${w ? "text-outline" : ""}`}>
                {word.split("").map((c, i) => (
                  <span key={i} className="hero-char inline-block">{c}</span>
                ))}
              </span>
            ))}
          </h1>
        </div>

        <div ref={stage} className="pointer-events-none flex justify-center gap-4 md:gap-8 [transform-style:preserve-3d]">
          {featured.slice(0, 3).map((p, i) => (
            <div
              key={p.handle}
              className={`hero-card relative aspect-[3/4] w-[26vw] max-w-[190px] overflow-hidden rounded-2xl border border-white/10 bg-ink-2 shadow-[0_40px_80px_-20px_rgba(0,0,0,.9)] ${i === 1 ? "-translate-y-4" : "translate-y-3"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(p.images[0]?.src ?? "", 500)} alt="" className="h-full w-full object-cover opacity-85" />
            </div>
          ))}
        </div>

        <div className="z-20 flex flex-col items-center gap-4">
          <p className="hero-fade max-w-md text-sm text-white/70 md:text-base">{store.tagline}</p>
          <div className="hero-fade flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary">Shop now</Link>
            <a href="#collection" className="btn-ghost">Explore</a>
          </div>
        </div>

        <p className="hero-next pointer-events-none absolute top-1/2 -translate-y-1/2 font-display text-[14vw] uppercase leading-none opacity-0 scale-75 text-accent md:text-[12vw]">Enter the store</p>
      </div>
    </section>
  );
}
