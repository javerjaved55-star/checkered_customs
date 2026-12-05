// Shopify CDN images take a width parameter; local images are returned unchanged.
export function img(src: string | null | undefined, width: number) {
  if (!src) return "/placeholder.svg";
  if (!src.startsWith("http")) return src;
  const u = new URL(src);
  u.searchParams.set("width", String(width));
  return u.toString();
}
