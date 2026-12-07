"use client";

import { useMemo, useState } from "react";
import { store } from "@/lib/config";
import type { Card } from "@/lib/types";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";

type Sort = "featured" | "low" | "high" | "az";
const PAGE = 24;

export default function ShopGrid({ cards, brands, initialCollection = "", initialBrand = "" }: { cards: Card[]; brands: string[]; initialCollection?: string; initialBrand?: string }) {
  const [col, setCol] = useState(initialCollection);
  const [brand, setBrand] = useState(initialBrand);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = cards.filter(
      (c) =>
        (!col || c.collections.includes(col)) &&
        (!brand || c.brand === brand) &&
        (!needle || `${c.title} ${c.brand} ${c.type}`.toLowerCase().includes(needle)),
    );
    if (sort === "low") out.sort((a, b) => a.price - b.price);
    if (sort === "high") out.sort((a, b) => b.price - a.price);
    if (sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
    return out;
  }, [cards, col, brand, q, sort]);

  const reset = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setShown(PAGE); };

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[{ key: "", name: "All" }, ...store.collections].map((c) => (
          <button key={c.key || "all"} onClick={() => reset(setCol)(c.key)} className={`chip ${col === c.key ? "chip-on" : ""}`}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="mb-10 flex flex-col gap-3 md:flex-row">
        <input value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Search tees, hats, pens…" aria-label="Search products" className="field flex-1" />
        <select value={brand} onChange={(e) => reset(setBrand)(e.target.value)} aria-label="Filter by brand" className="field md:w-56">
          <option value="">All brands</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort products" className="field md:w-52">
          <option value="featured">Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="az">A–Z</option>
        </select>
      </div>

      <p className="mb-6 text-sm text-white/50">{list.length} {list.length === 1 ? "product" : "products"}</p>
      <Reveal deps={[col, brand, q, sort, shown]} className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
        {list.slice(0, shown).map((c, i) => <ProductCard key={c.handle} c={c} eager={i < 8} />)}
      </Reveal>
      {list.length === 0 && <p className="py-20 text-center text-white/50">No products match. Try another search.</p>}
      {shown < list.length && (
        <div className="mt-14 text-center">
          <button onClick={() => setShown((s) => s + PAGE)} className="btn-ghost">
            Show more ({list.length - shown} left)
          </button>
        </div>
      )}
    </div>
  );
}
