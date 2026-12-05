"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { checkoutUrl, permalink, type CheckoutLine } from "@/lib/checkout";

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

// A finished studio design: garment sizes plus decoration and setup lines, sold as one unit.
export type DesignEntry = {
  id: string;
  handle: string;
  title: string;
  color: string;
  thumb: string;
  pieces: number;
  totalCents: number;
  summary: string[];
  items: CheckoutLine[];
  noteText: string;
};

type Cart = {
  lines: CartLine[];
  designs: DesignEntry[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  addDesign: (d: DesignEntry) => void;
  removeDesign: (id: string) => void;
  setQty: (variantId: number, qty: number) => void;
  checkout: () => Promise<void>;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "cc-cart-v2";

const lineNote = (l: CartLine) => (l.notes?.trim() ? `${l.title}${l.variantTitle && l.variantTitle !== "Default Title" ? ` (${l.variantTitle})` : ""}: ${l.notes.trim()}` : "");

// "Buy it now" for a single product.
export function checkoutLink(lines: { variantId: number; qty: number; title?: string; variantTitle?: string; notes?: string }[]) {
  const note = lines.map((l) => (l.notes?.trim() ? `${l.title ?? "Item"}${l.variantTitle ? ` (${l.variantTitle})` : ""}: ${l.notes.trim()}` : "")).filter(Boolean).join("\n");
  return permalink(lines, note);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [designs, setDesigns] = useState<DesignEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (saved) { setLines(saved.lines ?? []); setDesigns(saved.designs ?? []); }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ lines, designs })); } catch {}
  }, [lines, designs, ready]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((prev) => {
      const hit = prev.find((l) => l.variantId === line.variantId);
      if (hit) return prev.map((l) => (l.variantId === line.variantId ? { ...l, qty: l.qty + qty, notes: line.notes || l.notes } : l));
      return [...prev, { ...line, qty }];
    });
    setOpen(true);
  }, []);

  const addDesign = useCallback((d: DesignEntry) => {
    setDesigns((prev) => [...prev.filter((x) => x.id !== d.id), d]);
    setOpen(true);
  }, []);
  const removeDesign = useCallback((id: string) => setDesigns((prev) => prev.filter((d) => d.id !== id)), []);

  const setQty = useCallback((variantId: number, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.variantId !== variantId) : prev.map((l) => (l.variantId === variantId ? { ...l, qty } : l))));
  }, []);

  const checkout = useCallback(async () => {
    const all: CheckoutLine[] = [
      ...lines.map((l) => ({ variantId: l.variantId, qty: l.qty, properties: l.notes ? { "Imprint notes": l.notes } : undefined })),
      ...designs.flatMap((d) => d.items),
    ];
    const plainNotes = lines.map(lineNote).filter(Boolean).join("\n");
    const fullNote = [plainNotes, ...designs.map((d) => d.noteText)].filter(Boolean).join("\n\n");
    window.location.href = await checkoutUrl(all, plainNotes, fullNote);
  }, [lines, designs]);

  const value = useMemo<Cart>(
    () => ({
      lines,
      designs,
      count: lines.reduce((s, l) => s + l.qty, 0) + designs.reduce((s, d) => s + d.pieces, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0) + designs.reduce((s, d) => s + d.totalCents / 100, 0),
      open,
      setOpen,
      add,
      addDesign,
      removeDesign,
      setQty,
      checkout,
    }),
    [lines, designs, open, add, addDesign, removeDesign, setQty, checkout],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
