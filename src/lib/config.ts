// Brand copy and links. Product data comes from data/catalog.json (npm run sync).
const domain = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN || "p0j2ik-6k.myshopify.com";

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
  // Every page lives on this site. Only checkout (payment) is handled by Shopify.
  links: {
    studio: "/customize",
    studioFor: (handle: string) => `/customize/${handle}`,
    quote: "/quote",
    quoteFor: (handle: string) => `/quote?product=${handle}`,
    quickOrderFor: (handle: string) => `/customize/${handle}`,
    bundles: "/bundles",
    contractPrinting: "/contract-printing",
    wholesale: "/wholesale",
    reorder: "/reorder",
    about: "/about",
    contact: "/contact",
    services: "/services",
    brands: "/brands",
  },
  contact: {
    phone: "314-740-3648",
    phoneHref: "tel:3147403648",
    email: "orders@checkeredcustoms.com",
    address: ["946 Hemsath Road STE A", "Saint Charles, MO 63303"],
    mapHref: "https://maps.google.com/?q=946+Hemsath+Road+STE+A+Saint+Charles+MO+63303",
    instagram: "@checkeredcustoms",
    instagramHref: "https://www.instagram.com/checkeredcustoms/",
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
    { name: "Racewear", path: "/bundles/racewear" },
    { name: "Construction", path: "/bundles/construction" },
    { name: "Restaurants", path: "/bundles/restaurant" },
    { name: "Team sports", path: "/bundles/team-sports" },
    { name: "Corporate events", path: "/bundles/corporate-events" },
  ].map((i) => ({ ...i, href: i.path })),
  freeShippingThreshold: null as number | null,
};
