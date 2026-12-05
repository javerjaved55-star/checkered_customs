"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/money";
import { store } from "@/lib/config";

export default function CartDrawer() {
  const { lines, open, setOpen, setQty, subtotal, checkoutUrl, count } = useCart();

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
          {lines.length === 0 ? (
            <div className="grid h-full place-items-center text-center text-white/60">
              <div>
                <p className="mb-6">Your cart is empty.</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Start shopping</Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-5">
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

        {lines.length > 0 && (
          <div className="border-t border-white/10 p-6">
            <div className="mb-1 flex justify-between text-lg"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <p className="mb-5 text-xs text-white/50">Shipping and taxes are calculated at checkout.</p>
            <a href={checkoutUrl} className="btn-primary w-full justify-center text-base">Checkout securely</a>
          </div>
        )}
      </aside>
    </div>
  );
}
