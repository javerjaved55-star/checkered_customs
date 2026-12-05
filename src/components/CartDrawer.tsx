"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/money";
import { store } from "@/lib/config";

export default function CartDrawer() {
  const { lines, designs, open, setOpen, setQty, removeDesign, subtotal, checkout, count } = useCart();
  const [going, setGoing] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, setOpen]);

  const threshold = store.freeShippingThreshold;
  const left = threshold ? Math.max(0, threshold - subtotal) : 0;

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ink-2 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <h2 className="font-display text-3xl uppercase">Your cart ({count})</h2>
          <button onClick={() => setOpen(false)} className="text-sm uppercase tracking-widest hover:text-accent">Close</button>
        </div>

        {threshold ? (
          <div className="border-b border-white/10 px-6 py-4 text-sm">
            {left > 0 ? <>You are <b className="text-accent">{money(left)}</b> away from free shipping</> : <>You unlocked <b className="text-accent">free shipping</b></>}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-accent transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / threshold) * 100)}%` }} />
            </div>
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          {lines.length === 0 && designs.length === 0 ? (
            <div className="grid h-full place-items-center text-center text-white/60">
              <div>
                <p className="mb-6">Your cart is empty.</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Start shopping</Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-5">
              {designs.map((d) => (
                <li key={d.id} className="flex gap-4 rounded-2xl border border-accent/30 bg-accent/[0.04] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.thumb} alt="" className="h-24 w-20 rounded-lg bg-paper object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Your design · {d.id}</p>
                    <Link href={`/customize/${d.handle}`} onClick={() => setOpen(false)} className="truncate font-medium hover:text-accent">{d.title}</Link>
                    <span className="text-xs text-white/50">{d.color} · {d.pieces} pcs</span>
                    {d.summary.map((s) => <span key={s} className="truncate text-xs text-white/40">{s}</span>)}
                    <div className="mt-auto flex items-center justify-between pt-1">
                      <button onClick={() => removeDesign(d.id)} className="text-xs uppercase tracking-widest text-white/40 hover:text-white">Remove</button>
                      <span>{money(d.totalCents / 100)}</span>
                    </div>
                  </div>
                </li>
              ))}
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image} alt="" className="h-20 w-20 rounded-lg bg-paper object-contain p-1" />
                  <div className="flex flex-1 flex-col">
                    <Link href={`/products/${l.handle}`} onClick={() => setOpen(false)} className="font-medium hover:text-accent">{l.title}</Link>
                    {l.variantTitle !== "Default Title" && <span className="text-sm text-white/50">{l.variantTitle}</span>}
                    {l.notes && <span className="line-clamp-2 text-xs text-white/40">Notes: {l.notes}</span>}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-white/15">
                        <button className="px-3 py-1" onClick={() => setQty(l.variantId, l.qty - 1)} aria-label="Decrease quantity">−</button>
                        <span className="w-6 text-center text-sm">{l.qty}</span>
                        <button className="px-3 py-1" onClick={() => setQty(l.variantId, l.qty + 1)} aria-label="Increase quantity">+</button>
                      </div>
                      <span>{money(l.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {(lines.length > 0 || designs.length > 0) && (
          <div className="border-t border-white/10 p-6">
            <div className="mb-1 flex justify-between text-lg"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <p className="mb-5 text-xs text-white/50">Shipping and taxes are calculated at checkout.</p>
            <button
              onClick={async () => { setGoing(true); try { await checkout(); } finally { setTimeout(() => setGoing(false), 4000); } }}
              disabled={going}
              className="btn-primary w-full justify-center text-base disabled:opacity-60"
            >
              {going ? "Opening checkout…" : "Checkout securely"}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
