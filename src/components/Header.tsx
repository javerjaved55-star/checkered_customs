"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { store } from "@/lib/config";

export default function Header() {
  const { count, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!count) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- brief animation pulse when the count changes
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-ink/80 py-3 backdrop-blur-md" : "py-5"
      }`}
    >
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 md:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label={`${store.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cc-mark-white.png" alt="" width={36} height={36} className="h-8 w-8 transition-transform duration-500 hover:rotate-[360deg] md:h-9 md:w-9" />
          <span className="whitespace-nowrap font-display text-base tracking-wide uppercase md:text-xl">{store.name}</span>
        </Link>
        <nav className="flex items-center gap-3 whitespace-nowrap text-xs uppercase tracking-[0.18em] md:gap-6 md:text-sm">
          <Link href="/shop" className="hover:text-accent transition-colors">Shop</Link>
          <Link href="/customize" className="hidden md:inline hover:text-accent transition-colors">Design studio</Link>
          <a href={store.links.bundles} className="hidden lg:inline hover:text-accent transition-colors">Bundles</a>
          <a href={store.links.quote} className="hidden md:inline hover:text-accent transition-colors">Get a quote</a>
          <button
            onClick={() => setOpen(true)}
            className={`relative flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 md:px-4 md:py-2 transition hover:border-accent hover:text-accent ${bump ? "scale-110" : ""}`}
            aria-label={`Open cart, ${count} items`}
          >
            Cart
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-ink">
              {count}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
