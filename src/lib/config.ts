// Brand copy and links. Product data comes from data/catalog.json (npm run sync).
const domain = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN || "p0j2ik-6k.myshopify.com";
const page = (path: string) => `https://${domain}${path}`;

export const store = {
  name: "Checkered Customs",
  domain,
  currency: "USD",
  location: "Saint Charles, MO",
  tagline: "Custom printing & embroidery for businesses, teams, events and race crews.",
  perks: [
    "Custom printing & embroidery",
    "Design online in our studio",
    "Carhartt · Gildan · Bella+Canvas · Comfort Colors",
    "Bulk pricing on promo products",
    "Made in Saint Charles, MO",
  ],
  links: {
    studio: page("/pages/design-studio"),
    studioFor: (handle: string) => page(`/pages/design-studio?product=${handle}`),
    quote: page("/pages/inquiry"),
    quoteFor: (handle: string) => page(`/pages/inquiry?product=${handle}`),
    quickOrderFor: (handle: string) => page(`/pages/quick-order?product=${handle}`),
    bundles: page("/pages/bundles"),
    contractPrinting: page("/pages/contract-printing"),
    wholesale: page("/pages/wholesale"),
    reorder: page("/pages/reorder"),
    about: page("/pages/about"),
    contact: page("/pages/contact"),
  },
  // Homepage collections, matched on Shopify product tags.
  collections: [
    { key: "t-shirts", name: "T-Shirts" },
    { key: "sweatshirts", name: "Hoodies & Sweats" },
    { key: "headwear", name: "Hats & Beanies" },
    { key: "outerwear", name: "Jackets" },
    { key: "polos-work", name: "Polos & Workwear" },
    { key: "bags", name: "Bags" },
    { key: "promo", name: "Promo Products" },
  ],
  industries: [
    { name: "Racewear", path: "/pages/bundle-racewear" },
    { name: "Construction", path: "/pages/bundle-construction" },
    { name: "Restaurants", path: "/pages/bundle-restaurant" },
    { name: "Team sports", path: "/pages/bundle-team-sports" },
    { name: "Corporate events", path: "/pages/bundle-corporate-events" },
  ].map((i) => ({ ...i, href: page(i.path) })),
  freeShippingThreshold: null as number | null,
};
