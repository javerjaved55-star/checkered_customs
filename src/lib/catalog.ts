// Server-only: reads the full synced catalog at build time. Never import from a client component.
import data from "../../data/catalog.json";
import { store } from "./config";
import type { Card, Catalog, Kind, Product, ProductDetail, Swatch } from "./types";

const catalog = data as unknown as Catalog;

// Helper products the studio uses for fees are not for sale on their own.
export const products: Product[] = catalog.products.filter((p) => !p.handle.startsWith("studio-"));
const byHandle = new Map(products.map((p) => [p.handle, p]));
export const getProduct = (handle: string) => byHandle.get(handle);
export const currency = catalog.currency;

export function kindOf(p: Product): Kind {
  if (p.tags.includes("cc-studio")) return "apparel";
  if (p.options.some((o) => o.name === "Quantity")) return "promo";
  return "standard";
}

// ---- colours -------------------------------------------------------------
const known = catalog.swatches ?? {};
const BASIC: Record<string, string> = {
  black: "#111111", white: "#ffffff", navy: "#1f2a44", red: "#c8102e", royal: "#2554c7", blue: "#2f7fc1",
  green: "#2e9b4f", forest: "#24452f", kelly: "#2e9b4f", lime: "#9bd13a", olive: "#6b6b3a", military: "#5b5b3a",
  grey: "#9a9a9a", gray: "#9a9a9a", heather: "#b5b5b5", charcoal: "#3d3d3d", graphite: "#4a4a4a", ash: "#d9d9d6",
  silver: "#c0c0c0", maroon: "#6d1f2a", burgundy: "#6d1f2a", cardinal: "#8a1c2b", orange: "#f26b21", yellow: "#f2c230",
  gold: "#f2a900", purple: "#5b2d8e", pink: "#f4a6c6", brown: "#5a3b26", tan: "#c9a77c", khaki: "#c3b091", sand: "#d8c8a8",
  natural: "#efe7d6", cream: "#f3ead3", ivory: "#f6f1e1", teal: "#1a8a8a", turquoise: "#30c5c5", aqua: "#4fd1d9",
  mint: "#a8e6cf", coral: "#ff7f6e", berry: "#9b2a5b", camo: "#6b6b4a", clear: "#e8f2f6", neon: "#d4ff3a", sky: "#8ecdf0",
  carolina: "#7bafd4", sapphire: "#0f52ba", indigo: "#3f4a8a", denim: "#4a6a8a", stone: "#bdb6a6", pepper: "#555555",
};
// Learn word -> hex from the store's own swatches, e.g. "True Navy" teaches "navy".
const learned: Record<string, string> = {};
for (const [name, hex] of Object.entries(known)) {
  const w = name.toLowerCase().split(/[^a-z]+/).filter(Boolean)[0];
  if (w && !learned[w]) learned[w] = hex;
}
export function colorHex(name: string) {
  if (known[name]) return known[name];
  for (const w of name.toLowerCase().split(/[^a-z]+/).filter(Boolean)) {
    if (BASIC[w]) return BASIC[w];
    if (learned[w]) return learned[w];
  }
  return "#bdbdb8";
}

const colorIndex = (p: Product) => p.options.findIndex((o) => /colou?r/i.test(o.name));

export function swatchesOf(p: Product): Swatch[] {
  const ci = colorIndex(p);
  if (ci < 0) return [];
  return p.options[ci].values.map((name) => ({
    name,
    hex: colorHex(name),
    image: p.variants.find((v) => v.options[ci] === name && v.image)?.image ?? null,
  }));
}

// ---- prices --------------------------------------------------------------
function priceOf(p: Product): { price: number; note: string } {
  if (p.fromPrice) return { price: p.fromPrice.from, note: p.fromPrice.note };
  return { price: p.price, note: "" };
}

const tierPieces = (label: string) => Number(label.replace(/[^0-9]/g, "")) || 1;

// ---- views ----------------------------------------------------------------
export function toCard(p: Product): Card {
  const sw = swatchesOf(p);
  const kind = kindOf(p);
  const { price, note } = priceOf(p);
  const single = kind === "standard" && p.variants.length === 1 && p.variants[0].available ? p.variants[0] : null;
  const withImg = sw.filter((s) => s.image);
  return {
    handle: p.handle,
    title: p.title,
    brand: p.vendor,
    type: p.type,
    kind,
    price,
    priceNote: note,
    image: p.images[0]?.src ?? null,
    swatches: (withImg.length ? withImg : sw).slice(0, 6),
    colorCount: sw.length,
    collections: store.collections.filter((c) => p.tags.includes(c.key)).map((c) => c.key),
    quick: single ? { variantId: single.id, title: single.title, price: single.price } : null,
  };
}

export function toDetail(p: Product): ProductDetail {
  const sw = swatchesOf(p);
  const variantImages = new Set(p.variants.map((v) => v.image).filter(Boolean) as string[]);
  // Lifestyle/detail shots are the images no variant points at; keep a handful.
  const general = p.images.map((i) => i.src).filter((s) => !variantImages.has(s)).slice(0, 6);
  const images = general.length ? general : p.images.slice(0, 1).map((i) => i.src);
  const { price, note } = priceOf(p);
  return {
    handle: p.handle,
    title: p.title,
    vendor: p.vendor,
    type: p.type,
    kind: kindOf(p),
    descriptionHtml: p.descriptionHtml,
    options: p.options,
    variants: p.variants,
    swatches: sw,
    images,
    price,
    priceNote: note,
    freeProof: /free proof/i.test(p.descriptionHtml),
  };
}

export const cards: Card[] = products.map(toCard);
const cardBy = new Map(cards.map((c) => [c.handle, c]));

export const bestSellers: Card[] = (() => {
  const picked = (catalog.bestSellers ?? []).map((h) => cardBy.get(h)).filter(Boolean) as Card[];
  const fill = cards.filter((c) => c.image && !picked.includes(c));
  return [...picked, ...fill].slice(0, 12);
})();

export const collections = store.collections.map((c) => {
  const items = cards.filter((x) => x.collections.includes(c.key));
  return { ...c, count: items.length, cover: items.find((x) => x.image)?.image ?? null };
}).filter((c) => c.count > 0);

export const brands = Array.from(new Set(cards.map((c) => c.brand))).sort();

export function related(p: Product, n = 10): Card[] {
  const tagSet = new Set(p.tags);
  return cards
    .filter((c) => c.handle !== p.handle)
    .map((c) => ({ c, s: (c.type === p.type ? 3 : 0) + c.collections.filter((k) => tagSet.has(k)).length }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.c);
}

export { tierPieces };
