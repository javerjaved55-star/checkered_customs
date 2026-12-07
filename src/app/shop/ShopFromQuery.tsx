"use client";

import { useSearchParams } from "next/navigation";
import ShopGrid from "@/components/ShopGrid";
import type { Card } from "@/lib/types";

export default function ShopFromQuery({ cards, brands }: { cards: Card[]; brands: string[] }) {
  const q = useSearchParams();
  const c = q.get("c") ?? "";
  const brand = q.get("brand") ?? "";
  return <ShopGrid key={c + brand} cards={cards} brands={brands} initialCollection={c} initialBrand={brand} />;
}
