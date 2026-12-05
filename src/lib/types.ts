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
  sample?: boolean;
};

export type Catalog = {
  source: "shopify" | "csv" | "sample";
  syncedAt: string;
  currency: string;
  products: Product[];
};
