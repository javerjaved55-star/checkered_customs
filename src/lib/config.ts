// Edit brand copy here. Everything else comes from the synced Shopify catalog.
export const store = {
  name: "Checkered Customs",
  domain: process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN || "p0j2ik-6k.myshopify.com",
  tagline: "Built different. Driven by detail.",
  heroLine: ["Checkered", "Customs"],
  // Short selling points shown in the ticker. Keep them true for the client's store.
  perks: ["Secure Shopify checkout", "Shop the full collection", "New drops added regularly", "Made to stand out"],
  // Set to a number (e.g. 100) to show a free-shipping progress bar in the cart.
  freeShippingThreshold: null as number | null,
};
