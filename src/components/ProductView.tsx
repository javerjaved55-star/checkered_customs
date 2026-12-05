"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCart, checkoutLink } from "./CartProvider";
import { gsap, reducedMotion } from "@/lib/gsap";
import { img } from "@/lib/catalog";
import { money } from "@/lib/money";
import type { Product } from "@/lib/types";

export default function ProductView({ p }: { p: Product }) {
  const { add } = useCart();
  const firstAvail = p.variants.find((v) => v.available) ?? p.variants[0];
  const [sel, setSel] = useState<string[]>(firstAvail.options);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [showBar, setShowBar] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);

  const variant = useMemo(
    () => p.variants.find((v) => v.options.every((o, i) => o === sel[i])) ?? firstAvail,
    [p.variants, sel, firstAvail],
  );
  const hasOptions = !(p.variants.length === 1 && variant.title === "Default Title");

  // Jump the gallery to the variant's own image when one exists.
  useEffect(() => {
    if (!variant.image) return;
    const i = p.images.findIndex((x) => x.src.split("?")[0] === variant.image!.split("?")[0]);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow the selected variant
    if (i > -1) setImgIdx(i);
  }, [variant, p.images]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".pv-in", { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07 });
      gsap.from(stage.current, { rotateY: -25, rotateX: 10, scale: 0.9, opacity: 0, duration: 1.4, ease: "expo.out" });
    });
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (buyRef.current) io.observe(buyRef.current);
    return () => { ctx.revert(); io.disconnect(); };
  }, []);

  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(stage.current, { rotateY: x * 18, rotateX: -y * 14, duration: 0.6, ease: "power3.out" });
    stage.current?.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    stage.current?.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const untilt = () => gsap.to(stage.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1,0.5)" });

  const isAvail = (optIdx: number, value: string) =>
    p.variants.some((v) => v.available && v.options[optIdx] === value && v.options.every((o, i) => i === optIdx || i > optIdx || o === sel[i]));

  const addToCart = () =>
    add(
      { variantId: variant.id, handle: p.handle, title: p.title, variantTitle: variant.title, price: variant.price, image: img(variant.image ?? p.images[0]?.src ?? "", 300) },
      qty,
    );

  const saving = variant.compareAtPrice && variant.compareAtPrice > variant.price ? variant.compareAtPrice - variant.price : 0;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="[perspective:1400px]" onPointerMove={tilt} onPointerLeave={untilt}>
            <div ref={stage} className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-ink-2 [transform-style:preserve-3d] shadow-[0_60px_120px_-40px_rgba(0,0,0,.9)]">
              {p.images.map((im, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={im.src} src={img(im.src, 1200)} alt={im.alt} className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${i === imgIdx ? "scale-100 opacity-100" : "scale-110 opacity-0"}`} />
              ))}
              <div className="glare pointer-events-none absolute inset-0" />
            </div>
          </div>
          {p.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {p.images.map((im, i) => (
                <button key={im.src} onClick={() => setImgIdx(i)} aria-label={`Show image ${i + 1}`} className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${i === imgIdx ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(im.src, 200)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:py-10">
          <p className="pv-in text-xs uppercase tracking-[0.4em] text-accent">{p.type || p.vendor}</p>
          <h1 className="pv-in mt-3 font-display text-5xl uppercase leading-[0.9] md:text-7xl">{p.title}</h1>
          <div className="pv-in mt-6 flex items-baseline gap-3">
            <span className="text-3xl">{money(variant.price)}</span>
            {saving > 0 && (
              <>
                <s className="text-lg text-white/40">{money(variant.compareAtPrice!)}</s>
                <span className="tag bg-accent text-ink">Save {money(saving)}</span>
              </>
            )}
          </div>
          {p.sample && <p className="pv-in mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white/60">Sample product shown for the preview. The real catalog replaces it after the Shopify sync.</p>}

          {hasOptions &&
            p.options.map((opt, oi) => (
              <fieldset key={opt.name} className="pv-in mt-8">
                <legend className="mb-3 text-sm uppercase tracking-widest text-white/60">
                  {opt.name}: <span className="text-white">{sel[oi]}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {opt.values.map((val) => {
                    const ok = isAvail(oi, val);
                    return (
                      <button
                        key={val}
                        onClick={() => setSel((s) => s.map((x, i) => (i === oi ? val : x)))}
                        className={`chip min-w-14 ${sel[oi] === val ? "chip-on" : ""} ${ok ? "" : "line-through opacity-40"}`}
                        aria-pressed={sel[oi] === val}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

          <div ref={buyRef} className="pv-in mt-10 flex flex-col gap-3">
            <div className="flex gap-3">
              <div className="flex items-center rounded-full border border-white/15">
                <button className="px-4 py-3" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span className="w-8 text-center">{qty}</span>
                <button className="px-4 py-3" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">+</button>
              </div>
              <button disabled={!variant.available} onClick={addToCart} className="btn-primary flex-1 justify-center text-base disabled:cursor-not-allowed disabled:opacity-40">
                {variant.available ? `Add to cart · ${money(variant.price * qty)}` : "Sold out"}
              </button>
            </div>
            {variant.available && (
              <a href={checkoutLink([{ variantId: variant.id, qty }])} className="btn-ghost justify-center">Buy it now</a>
            )}
          </div>

          <ul className="pv-in mt-8 grid grid-cols-2 gap-3 text-sm text-white/60">
            <li className="rounded-xl border border-white/10 p-4">🔒 Secure Shopify checkout</li>
            <li className="rounded-xl border border-white/10 p-4">💳 Major cards & wallets</li>
          </ul>

          {p.descriptionHtml && (
            <div className="pv-in prose-desc mt-10 border-t border-white/10 pt-8 text-white/75" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} />
          )}
        </div>
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/90 backdrop-blur-md transition-transform duration-500 ${showBar ? "translate-y-0" : "translate-y-full"}`}>
        <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-5 py-3 md:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(p.images[imgIdx]?.src ?? "", 120)} alt="" className="hidden h-12 w-10 rounded-md object-cover sm:block" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{p.title}</p>
            <p className="text-sm text-white/60">{hasOptions ? `${variant.title} · ` : ""}{money(variant.price)}</p>
          </div>
          <button disabled={!variant.available} onClick={addToCart} className="btn-primary disabled:opacity-40">
            {variant.available ? "Add to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </>
  );
}
