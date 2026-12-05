# Checkered Customs: interactive storefront

A scroll-driven storefront for the Checkered Customs Shopify store. Shoppers browse here, and orders and payments go through the store's normal Shopify checkout.

- **3D horizontal gallery:** the section pins in place, and vertical scrolling moves the products sideways in a coverflow (cards turn, recede and dim). Cards tilt under the mouse.
- **Hero:** the headline splits apart and the product cards fly forward as you scroll.
- **Category stack:** sticky cards that stack on top of each other.
- **Full store:** every product, with filters, search and sorting.
- **Product pages:** a 3D-tilt image, variant picker, a sticky add-to-cart bar, "Buy it now" and SEO product data.
- **Cart drawer:** the cart saves in the browser, and checkout opens Shopify's own checkout through a cart permalink.
- Respects `prefers-reduced-motion`.

## Product data

Products come from `data/catalog.json`. It currently holds **sample products**, which are marked "Sample" on the site. To load the real catalog:

```bash
STOREFRONT_PASSWORD=the-store-password npm run sync   # while the store is password-protected
npm run sync                                           # once the store is public
npm run sync -- --csv products_export.csv              # or from Admin > Products > Export
```

Commit the updated `data/catalog.json`, and Vercel redeploys automatically.
Use the password or public method, not the CSV, whenever possible. The CSV export has no variant IDs, so checkout links can't be built from it.

## Settings

- `src/lib/config.ts` holds the brand name, tagline, ticker text and an optional free-shipping bar.
- Env `NEXT_PUBLIC_SHOPIFY_DOMAIN` sets the checkout domain (default `p0j2ik-6k.myshopify.com`). Set it to the client's custom domain once one is connected.
- Env `NEXT_PUBLIC_ALLOW_INDEXING=1` lets search engines index the site after launch. Until then, the preview is `noindex`.

## Develop

```bash
npm install
npm run dev
```
