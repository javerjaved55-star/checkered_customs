"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";

type Sort = "featured" | "low" | "high" | "az";

export default function ShopGrid({ products, initialType = "", showControls = true }: { products: Product[]; initialType?: string; showControls?: boolean }) {
  const types = useMemo(() => Array.from(new Set(products.map((p) => p.type).filter(Boolean))), [products]);
  const [type, setType] = useState(initialType);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = products.filter(
      (p) =>
        (!type || p.type === type) &&
        (!needle || [p.title, p.type, p.vendor, ...p.tags].join(" ").toLowerCase().includes(needle)),
    );
    if (sort === "low") out.sort((a, b) => a.price - b.price);
    if (sort === "high") out.sort((a, b) => b.price - a.price);
    if (sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
    return out;
  }, [products, type, q, sort]);

  return (
    <div>
      {showControls && (
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {["", ...types].map((t) => (
              <button key={t || "all"} onClick={() => setType(t)} className={`chip ${type === t ? "chip-on" : ""}`}>
                {t || "All"}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-full rounded-full border border-white/15 bg-transparent px-5 py-2.5 text-sm outline-none focus:border-accent md:w-64" />
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort products" className="rounded-full border border-white/15 bg-ink px-4 py-2.5 text-sm outline-none focus:border-accent">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="az">A–Z</option>
            </select>
          </div>
        </div>
      )}
      <p className="mb-6 text-sm text-white/40">{list.length} {list.length === 1 ? "product" : "products"}</p>
      <Reveal deps={[type, q, sort]} className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
        {list.map((p, i) => <ProductCard key={p.handle} p={p} eager={i < 4} />)}
      </Reveal>
      {list.length === 0 && <p className="py-20 text-center text-white/50">No products match. Try another search.</p>}
    </div>
  );
}
