"use client";

import Link from "next/link";
import { ViewTransition, useEffect, useMemo, useRef, useState } from "react";
import { useCart, checkoutLink } from "./CartProvider";
import PaintSwap, { type Splash } from "./PaintSwap";
import { Dot } from "./Swatches";
import { gsap, reducedMotion } from "@/lib/gsap";
import { img } from "@/lib/img";
import { money } from "@/lib/money";
import { store } from "@/lib/config";
import type { ProductDetail } from "@/lib/types";

const pieces = (label: string) => Number(label.replace(/[^0-9]/g, "")) || 1;

export default function ProductView({ p }: { p: ProductDetail }) {
  const { add } = useCart();
  const ci = p.options.findIndex((o) => /colou?r/i.test(o.name));
  const qi = p.options.findIndex((o) => o.name === "Quantity");
  const first = p.variants.find((v) => v.available) ?? p.variants[0];
  const [sel, setSel] = useState<string[]>(first.options);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [shot, setShot] = useState<string | null>(null);
  const [showBar, setShowBar] = useState(false);
  const [splash, setSplash] = useState<Splash | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);

  const variant = useMemo(() => p.variants.find((v) => v.options.every((o, i) => o === sel[i])) ?? first, [p.variants, sel, first]);
  const color = ci > -1 ? p.swatches.find((s) => s.name === sel[ci]) : undefined;
  const colorImage = color?.image ?? null;
  // Colours without their own photo show the first colour that has one, and say so.
  const fallback = p.swatches.find((s) => s.image) ?? null;
  const shownPhotos = color ? (p.colorPhotos[color.name]?.length ? p.colorPhotos[color.name] : fallback ? p.colorPhotos[fallback.name] ?? [] : []) : [];
  const main = shot ?? colorImage ?? fallback?.image ?? p.images[0] ?? null;
  const photoOf = color && !colorImage && fallback && fallback.name !== color.name ? fallback.name : null;
  const thumbs = Array.from(new Set([...shownPhotos, ...p.images].filter(Boolean) as string[]));
  const apparel = p.kind === "apparel";
  const hasChoices = !(p.variants.length === 1 && first.title === "Default Title");

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (buyRef.current) io.observe(buyRef.current);
    return () => io.disconnect();
  }, []);

  const pick = (oi: number, val: string, e?: React.MouseEvent) => {
    setSel((s) => s.map((x, i) => (i === oi ? val : x)));
    if (oi === ci) {
      setShot(null);
      // Start the ink from the side of the photo nearest the swatch that was clicked.
      const r = stage.current?.getBoundingClientRect();
      if (r && e) {
        const x = Math.min(110, Math.max(-10, ((e.clientX - r.left) / r.width) * 100));
        const y = Math.min(110, Math.max(-10, ((e.clientY - r.top) / r.height) * 100));
        setSplash({ hex: p.swatches.find((s) => s.name === val)?.hex ?? "#888", x, y });
      }
    }
  };

  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(stage.current, { rotateY: x * 12, rotateX: -y * 10, duration: 0.5, ease: "power2.out" });
  };
  const untilt = () => gsap.to(stage.current, { rotateY: 0, rotateX: 0, duration: 0.7, ease: "power3.out" });

  const isAvail = (oi: number, val: string) =>
    p.variants.some((v) => v.available && v.options[oi] === val && v.options.every((o, i) => i >= oi || o === sel[i]));

  const addToCart = () =>
    add(
      { variantId: variant.id, handle: p.handle, title: p.title, variantTitle: variant.title, price: variant.price, image: img(colorImage ?? p.images[0], 300), notes: notes.trim() || undefined },
      qty,
    );

  // Apparel price is per piece with a 1-colour print (from the store's theme); others are the variant price.
  const shownPrice = apparel ? p.price : variant.price;
  const perPiece = qi > -1 ? variant.price / pieces(variant.options[qi]) : null;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="[perspective:1400px]" onPointerMove={tilt} onPointerLeave={untilt}>
            <ViewTransition name={`product-${p.handle}`} share="morph" default="none">
            <div ref={stage} data-pdp-photo className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-paper shadow-[0_50px_100px_-40px_rgba(0,0,0,.9)]">
              <PaintSwap src={img(main, 1200)} splash={shot ? null : splash} alt={color ? `${p.title} in ${color.name}` : p.title} className="absolute inset-0" imgClassName="object-cover object-top" />
              {color && (
                <span key={color.name} className="color-tag absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full bg-ink/85 py-1.5 pl-1.5 pr-3 text-xs text-white">
                  <span className="h-5 w-5 rounded-full ring-1 ring-white/40" style={{ background: color.hex }} />
                  {color.name}
                </span>
              )}
              {photoOf && (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1.5 text-[11px] text-ink">No photo of this colour yet · showing {photoOf}</span>
              )}
            </div>
            </ViewTransition>
          </div>
          {thumbs.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {thumbs.map((src) => (
                <button key={src} onClick={() => setShot(src)} aria-label="Show this photo" className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-paper transition ${src === main ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(src, 200)} alt="" className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-accent">{p.vendor}{p.type ? ` · ${p.type}` : ""}</p>
          <h1 className="mt-3 font-display text-4xl uppercase leading-[0.95] md:text-6xl">{p.title}</h1>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl">{apparel ? "From " : ""}{money(shownPrice)}</span>
            {apparel && p.priceNote && <span className="text-white/60">{p.priceNote}</span>}
            {perPiece !== null && <span className="text-white/60">{money(perPiece)} / piece</span>}
          </div>

          {ci > -1 && (
            <fieldset className="mt-8">
              <legend className="mb-3 text-sm uppercase tracking-widest text-white/60">
                Colour: <span className="text-white">{sel[ci]}</span> <span className="text-white/40">({p.swatches.length})</span>
              </legend>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {p.swatches.map((s) => (
                  <button
                    key={s.name}
                    title={s.name}
                    aria-label={s.name}
                    aria-pressed={sel[ci] === s.name}
                    onClick={(e) => pick(ci, s.name, e)}
                    className={`grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110 ${isAvail(ci, s.name) ? "" : "opacity-30"}`}
                  >
                    <span key={sel[ci] === s.name ? "on" : "off"} className={sel[ci] === s.name ? "swatch-pop" : ""}><Dot s={s} size={26} active={sel[ci] === s.name} /></span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {hasChoices &&
            p.options.map((opt, oi) =>
              oi === ci ? null : (
                <fieldset key={opt.name} className="mt-7">
                  <legend className="mb-3 text-sm uppercase tracking-widest text-white/60">
                    {apparel && opt.name === "Size" ? "Available sizes" : opt.name}
                    {!apparel && <>: <span className="text-white">{sel[oi]}</span></>}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {opt.values.map((val) => {
                      const ok = isAvail(oi, val);
                      if (apparel) return <span key={val} className="chip cursor-default">{val}</span>;
                      const v = qi === oi ? p.variants.find((x) => x.options[oi] === val && x.options.every((o, i) => i === oi || o === sel[i])) : null;
                      return (
                        <button key={val} onClick={() => pick(oi, val)} aria-pressed={sel[oi] === val} className={`chip ${sel[oi] === val ? "chip-on" : ""} ${ok ? "" : "line-through opacity-40"}`}>
                          {val}
                          {v && <span className="ml-2 normal-case tracking-normal opacity-70">{money(v.price / pieces(val))}/pc</span>}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ),
            )}

          <div ref={buyRef} className="mt-9 flex flex-col gap-3">
            {apparel ? (
              <>
                <Link href={`/customize/${p.handle}`} className="btn-primary justify-center text-base">Customize it: add your logo →</Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/wholesale" className="btn-ghost justify-center">Bulk & wholesale</Link>
                  <Link href={store.links.quoteFor(p.handle)} className="btn-ghost justify-center">Get a quote</Link>
                </div>
                <p className="text-sm text-white/50">Drop your logo on it, drag it into place and see the exact price live.</p>
              </>
            ) : (
              <>
                {qi > -1 && (
                  <label className="block">
                    <span className="mb-2 block text-sm uppercase tracking-widest text-white/60">Imprint notes (optional)</span>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Imprint text, colours, placement…" className="field w-full rounded-2xl" />
                    <span className="mt-1 block text-xs text-white/40">Email your logo after you order. Vector files (AI, EPS, PDF, SVG) or a high-resolution PNG work best.</span>
                  </label>
                )}
                <div className="flex gap-3">
                  {qi < 0 && (
                    <div className="flex items-center rounded-full border border-white/15">
                      <button className="px-4 py-3" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                      <span className="w-8 text-center">{qty}</span>
                      <button className="px-4 py-3" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">+</button>
                    </div>
                  )}
                  <button disabled={!variant.available} onClick={addToCart} className="btn-primary flex-1 justify-center text-base disabled:cursor-not-allowed disabled:opacity-40">
                    {variant.available ? `Add to cart · ${money(variant.price * qty)}` : "Sold out"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {variant.available && (
                    <a href={checkoutLink([{ variantId: variant.id, qty, title: p.title, variantTitle: variant.title, notes }])} className="btn-ghost justify-center">Buy it now</a>
                  )}
                  <Link href={store.links.quoteFor(p.handle)} className="btn-ghost justify-center">Request a quote</Link>
                </div>
              </>
            )}
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-white/65">
            {p.freeProof && <li className="rounded-xl border border-white/10 p-4">✓ Free proof before production</li>}
            <li className="rounded-xl border border-white/10 p-4">✓ Printed in {store.location}</li>
            <li className="rounded-xl border border-white/10 p-4">✓ Secure Shopify checkout</li>
          </ul>

          {p.descriptionHtml && <div className="prose-desc mt-10 border-t border-white/10 pt-8 text-white/75" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} />}
        </div>
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/90 backdrop-blur-md transition-transform duration-300 ${showBar ? "translate-y-0" : "translate-y-full"}`}>
        <div className="mx-auto flex max-w-[1500px] items-center gap-4 px-5 py-3 md:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(main, 120)} alt="" className="hidden h-12 w-12 rounded-md bg-paper object-contain p-0.5 sm:block" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{p.title}</p>
            <p className="text-sm text-white/60">{color ? `${color.name} · ` : ""}{apparel ? `From ${money(p.price)}` : money(variant.price)}</p>
          </div>
          {apparel ? (
            <Link href={`/customize/${p.handle}`} className="btn-primary">Customize</Link>
          ) : (
            <button disabled={!variant.available} onClick={addToCart} className="btn-primary disabled:opacity-40">{variant.available ? "Add to cart" : "Sold out"}</button>
          )}
        </div>
      </div>
    </>
  );
}
