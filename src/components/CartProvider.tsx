"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { store } from "@/lib/config";

export type CartLine = {
  variantId: number;
  handle: string;
  title: string;
  variantTitle: string;
  price: number;
  image: string;
  qty: number;
  notes?: string;
};

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: number, qty: number) => void;
  checkoutUrl: string;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "cc-cart-v1";

// Shopify cart permalink: /cart/<variant>:<qty>,... creates a cart and opens checkout.
// Imprint notes travel as the order note so the shop sees them with the order.
export function checkoutLink(lines: { variantId: number; qty: number; title?: string; variantTitle?: string; notes?: string }[]) {
  const valid = lines.filter((l) => l.variantId > 0 && l.qty > 0);
  if (!valid.length) return `https://${store.domain}/cart`;
  const notes = valid
    .filter((l) => l.notes?.trim())
    .map((l) => `${l.title ?? "Item"}${l.variantTitle ? ` (${l.variantTitle})` : ""}: ${l.notes!.trim()}`)
    .join("\n");
  const base = `https://${store.domain}/cart/${valid.map((l) => `${l.variantId}:${l.qty}`).join(",")}`;
  return notes ? `${base}?note=${encodeURIComponent(notes)}` : base;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (saved) setLines(JSON.parse(saved));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((prev) => {
      const hit = prev.find((l) => l.variantId === line.variantId);
      if (hit) return prev.map((l) => (l.variantId === line.variantId ? { ...l, qty: l.qty + qty, notes: line.notes || l.notes } : l));
      return [...prev, { ...line, qty }];
    });
    setOpen(true);
  }, []);

  const setQty = useCallback((variantId: number, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.variantId !== variantId) : prev.map((l) => (l.variantId === variantId ? { ...l, qty } : l))));
  }, []);

  const value = useMemo<Cart>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
      open,
      setOpen,
      add,
      setQty,
      checkoutUrl: checkoutLink(lines),
    }),
    [lines, open, add, setQty],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
