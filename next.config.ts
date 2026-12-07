import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Old store URLs keep working once the domain points at this site.
  async redirects() {
    return [
      { source: "/pages/inquiry", destination: "/quote", permanent: true },
      { source: "/pages/design-studio", destination: "/customize", permanent: true },
      { source: "/pages/quick-order", destination: "/customize", permanent: true },
      { source: "/pages/bundle-:slug", destination: "/bundles/:slug", permanent: true },
      { source: "/pages/:page(about|services|contract-printing|wholesale|bundles|contact|reorder|brands)", destination: "/:page", permanent: true },
      { source: "/collections/all", destination: "/shop", permanent: true },
      { source: "/collections/brand-:brand", destination: "/brands", permanent: true },
      { source: "/collections/:c", destination: "/shop?c=:c", permanent: true },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
