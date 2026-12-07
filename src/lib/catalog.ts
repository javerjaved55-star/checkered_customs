// Server-only: reads the full synced catalog at build time. Never import from a client component.
import data from "../../data/catalog.json";
import { store } from "./config";
import type { Card, Catalog, Kind, Product, ProductDetail, Swatch, StudioProduct } from "./types";
import { areasFor, kindOf as kindOfGarment, pickViews, sortSizes, storeHex, type FeeVariants } from "./studio";

const catalog = data as unknown as Catalog;

// Fee products the studio adds to the cart (print, embroidery, setup); not sold on their own.
export const studioFees: FeeVariants = Object.fromEntries(
  catalog.products.filter((p) => p.handle.startsWith("studio-")).map((p) => [p.handle, p.variants.map((v) => ({ id: v.id, options: v.options }))]),
);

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
// Garments: the swatch is sampled from that colour's own photo, so it matches the fabric.
// Other products (where "Black" may mean a lid or trim): the theme's colour for the name.
const known = catalog.swatches ?? {};
export function colorHex(name: string, p?: Product) {
  const sampled = p?.swatchHex?.[name];
  if (sampled && p && kindOf(p) === "apparel") return sampled;
  const named = known[name] ?? storeHex(name);
  return named === "#ccc" && sampled ? sampled : named;
}

const colorIndex = (p: Product) => p.options.findIndex((o) => /colou?r/i.test(o.name));

// Shopify's storefront feeds stop at 250 variants per product, so a few big products list
// colours that have no orderable variant here. Offer only colours that can be ordered.
const sellableColors = (p: Product, ci: number) => {
  const has = new Set(p.variants.map((v) => v.options[ci]));
  return p.options[ci].values.filter((c) => has.has(c));
};

// Photos of one colour, best first: model front, then flat front, back, sides.
const SHOW_ORDER = ["front", "model 1 front", "flat front", "product front", "model 1 back", "flat back", "product back", "back", "model 1 side", "flat direct-side", "flat side", "product left", "product right"];
function photosOf(p: Product, color: string, ci: number): string[] {
  const v = p.views?.[color];
  const list: string[] = [];
  if (v) {
    for (const k of SHOW_ORDER) if (v[k]) list.push(v[k]);
    for (const src of Object.values(v)) list.push(src);
  }
  const vi = p.variants.find((x) => x.options[ci] === color && x.image)?.image;
  if (vi) list.push(vi);
  return Array.from(new Set(list));
}

export function swatchesOf(p: Product): Swatch[] {
  const ci = colorIndex(p);
  if (ci < 0) return [];
  return sellableColors(p, ci).map((name) => ({
    name,
    hex: colorHex(name, p),
    image: photosOf(p, name, ci)[0] ?? null,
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
  const ci = colorIndex(p);
  const colorPhotos: Record<string, string[]> = {};
  if (ci > -1) for (const s of sw) colorPhotos[s.name] = photosOf(p, s.name, ci).slice(0, 6);
  // Lifestyle/detail shots belong to no colour; keep a handful.
  const tied = new Set([...Object.values(colorPhotos).flat(), ...(p.variants.map((v) => v.image).filter(Boolean) as string[]), ...Object.values(p.views ?? {}).flatMap((v) => Object.values(v))]);
  const general = p.images.map((i) => i.src).filter((s) => !tied.has(s)).slice(0, 4);
  const images = general.length || ci > -1 ? general : p.images.slice(0, 1).map((i) => i.src);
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
    colorPhotos,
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

// ---- design studio ----------------------------------------------------------
export const studioProducts = products.filter((p) => kindOf(p) === "apparel");

export function toStudio(p: Product): StudioProduct {
  const ci = colorIndex(p);
  const si = p.options.findIndex((o) => /size/i.test(o.name));
  const colors = ci > -1 ? sellableColors(p, ci) : ["Default"];
  const views: StudioProduct["views"] = {};
  for (const c of colors) {
    const labelled = p.views?.[c];
    const fallback = p.variants.find((v) => v.options[ci] === c && v.image)?.image ?? p.images[0]?.src;
    views[c] = labelled ? pickViews(labelled, kindOfGarment(p.type, p.title)) : fallback ? { front: { src: fallback, mirror: false, mode: "exact" } } : {};
  }
  return {
    handle: p.handle,
    title: p.title,
    brand: p.vendor,
    type: p.type,
    areas: areasFor(p.type, p.title),
    colors: colors.map((name) => ({ name, hex: colorHex(name, p), image: views[name]?.front?.src ?? null })),
    sizes: si > -1 ? sortSizes(p.options[si].values) : ["One size"],
    views,
    variants: p.variants.map((v) => ({
      id: v.id,
      color: ci > -1 ? v.options[ci] : "Default",
      size: si > -1 ? v.options[si] : "One size",
      cents: Math.round(v.price * 100),
      available: v.available,
    })),
    fromPrice: p.fromPrice?.from ?? p.price,
  };
}

export const studioCards: Card[] = studioProducts.map(toCard);
