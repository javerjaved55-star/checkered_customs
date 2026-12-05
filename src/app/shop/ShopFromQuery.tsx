"use client";

import { useSearchParams } from "next/navigation";
import ShopGrid from "@/components/ShopGrid";
import type { Product } from "@/lib/types";

export default function ShopFromQuery({ products }: { products: Product[] }) {
  const type = useSearchParams().get("type") ?? "";
  return <ShopGrid key={type} products={products} initialType={type} />;
}
