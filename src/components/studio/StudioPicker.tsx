"use client";

import Link from "next/link";
import { useState } from "react";
import { img } from "@/lib/img";
import { money } from "@/lib/money";
import { store } from "@/lib/config";
import type { Card } from "@/lib/types";

const PAGE = 24;

export default function StudioPicker({ cards }: { cards: Card[] }) {
  const [q, setQ] = useState("");
  const [col, setCol] = useState("");
  const [shown, setShown] = useState(PAGE);
  const cols = store.collections.filter((c) => c.key !== "promo");
  const n = q.trim().toLowerCase();
  const list = cards.filter((c) => (!col || c.collections.includes(col)) && (!n || `${c.title} ${c.brand}`.toLowerCase().includes(n)));
  return (
    <div>
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          {[{ key: "", name: "All" }, ...cols].map((c) => (
            <button key={c.key || "all"} onClick={() => { setCol(c.key); setShown(PAGE); }} className={`chip ${col === c.key ? "chip-on" : ""}`}>{c.name}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="Search tees, hoodies, hats…" aria-label="Search products" className="field md:ml-auto md:w-72" />
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {list.slice(0, shown).map((c) => (
          <Link key={c.handle} href={`/customize/${c.handle}`} className="reveal group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(c.image, 600)} alt={c.title} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-accent py-2 text-center text-xs font-bold uppercase tracking-widest text-ink opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">Customize →</span>
            </div>
            <p className="mt-3 line-clamp-2 text-[15px] font-medium group-hover:text-accent">{c.title}</p>
            <p className="text-sm text-white/60">From <b className="text-white">{money(c.price)}</b> <span className="text-white/45">{c.priceNote}</span></p>
          </Link>
        ))}
      </div>
      {shown < list.length && (
        <div className="mt-12 text-center"><button onClick={() => setShown((s) => s + PAGE)} className="btn-ghost">Show more ({list.length - shown} left)</button></div>
      )}
    </div>
  );
}
