export type Variant = {
  id: number;
  title: string;
  price: number;
  compareAtPrice: number | null;
  available: boolean;
  options: string[];
  image: string | null;
};

export type ProductOption = { name: string; values: string[] };

export type Product = {
  id: number;
  handle: string;
  title: string;
  vendor: string;
  type: string;
  tags: string[];
  descriptionHtml: string;
  images: { src: string; alt: string }[];
  options: ProductOption[];
  variants: Variant[];
  price: number;
  compareAtPrice: number | null;
  available: boolean;
  fromPrice?: { from: number; note: string };
  views?: Record<string, Record<string, string>>;
  swatchHex?: Record<string, string>;
  sample?: boolean;
};

export type Catalog = {
  source: "shopify" | "csv" | "sample";
  syncedAt: string;
  currency: string;
  products: Product[];
  swatches?: Record<string, string>;
  bestSellers?: string[];
};

// apparel: decorated through the store's design studio
// promo:   sold in quantity tiers, added straight to the cart
// standard: anything else, added straight to the cart
export type Kind = "apparel" | "promo" | "standard";

export type Swatch = { name: string; hex: string; image: string | null };

// Small, listing-sized view of a product that is safe to send to the browser.
export type Card = {
  handle: string;
  title: string;
  brand: string;
  type: string;
  kind: Kind;
  price: number;
  priceNote: string;
  image: string | null;
  swatches: Swatch[];
  colorCount: number;
  collections: string[];
  quick: { variantId: number; title: string; price: number } | null;
};

// Product-page view: full options and variants, but only the images the page can show.
export type ProductDetail = {
  handle: string;
  title: string;
  vendor: string;
  type: string;
  kind: Kind;
  descriptionHtml: string;
  options: ProductOption[];
  variants: Variant[];
  swatches: Swatch[];
  images: string[];
  colorPhotos: Record<string, string[]>;
  price: number;
  priceNote: string;
  freeProof: boolean;
};

export type StudioProduct = {
  handle: string;
  title: string;
  brand: string;
  type: string;
  areas: import("./studio").Area[];
  colors: Swatch[];
  sizes: string[];
  views: Record<string, Partial<Record<import("./studio").View, import("./studio").ViewPhoto>>>;
  variants: { id: number; color: string; size: string; cents: number; available: boolean }[];
  fromPrice: number;
};
