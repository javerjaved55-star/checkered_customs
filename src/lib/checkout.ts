import { store } from "./config";

export type CheckoutLine = { variantId: number; qty: number; properties?: Record<string, string> };

const TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2026-07";

// Cart permalink: /cart/<variant>:<qty>,...?note=... Works with no setup; designs travel in the order note.
export function permalink(lines: CheckoutLine[], note = "") {
  const merged = new Map<number, number>();
  lines.filter((l) => l.variantId > 0 && l.qty > 0).forEach((l) => merged.set(l.variantId, (merged.get(l.variantId) ?? 0) + l.qty));
  if (!merged.size) return `https://${store.domain}/cart`;
  const base = `https://${store.domain}/cart/${[...merged].map(([id, q]) => `${id}:${q}`).join(",")}`;
  return note.trim() ? `${base}?note=${encodeURIComponent(note.trim())}` : base;
}

// With a Storefront API token the cart keeps per-line properties (Design ID, placement,
// artwork links), exactly like an order placed in the store's own studio.
async function storefrontCart(lines: CheckoutLine[], note: string) {
  const res = await fetch(`https://${store.domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN! },
    body: JSON.stringify({
      query: `mutation($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      variables: {
        input: {
          note: note || undefined,
          lines: lines.map((l) => ({
            merchandiseId: `gid://shopify/ProductVariant/${l.variantId}`,
            quantity: l.qty,
            attributes: Object.entries(l.properties ?? {}).filter(([, v]) => v).map(([key, value]) => ({ key, value: String(value).slice(0, 2000) })),
          })),
        },
      },
    }),
  });
  const j = await res.json();
  const r = j?.data?.cartCreate;
  if (!r?.cart?.checkoutUrl) throw new Error(r?.userErrors?.[0]?.message || j?.errors?.[0]?.message || "Cart could not be created");
  return r.cart.checkoutUrl as string;
}

export async function checkoutUrl(lines: CheckoutLine[], note: string, noteWithProps: string) {
  if (TOKEN) {
    try {
      return await storefrontCart(lines, note);
    } catch (e) {
      console.warn("Storefront cart failed, using cart link instead:", e);
    }
  }
  return permalink(lines, noteWithProps);
}
