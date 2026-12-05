import data from "../../data/catalog.json";
import type { Catalog, Product } from "./types";

export const catalog = data as Catalog;
export const products: Product[] = catalog.products;

export const getProduct = (handle: string) => products.find((p) => p.handle === handle);

export const categories = Array.from(new Set(products.map((p) => p.type).filter(Boolean)));

export function related(p: Product, n = 8) {
  const same = products.filter((x) => x.handle !== p.handle && x.type === p.type);
  const rest = products.filter((x) => x.handle !== p.handle && x.type !== p.type);
  return [...same, ...rest].slice(0, n);
}

// Shopify CDN images accept a width param; local sample images are returned as-is.
export function img(src: string, width: number) {
  if (!src.startsWith("http")) return src;
  const u = new URL(src);
  u.searchParams.set("width", String(width));
  return u.toString();
}
