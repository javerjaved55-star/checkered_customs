"use client";

import { useSearchParams } from "next/navigation";
import ShopGrid from "@/components/ShopGrid";
import type { Card } from "@/lib/types";

export default function ShopFromQuery({ cards, brands }: { cards: Card[]; brands: string[] }) {
  const c = useSearchParams().get("c") ?? "";
  return <ShopGrid key={c} cards={cards} brands={brands} initialCollection={c} />;
}
