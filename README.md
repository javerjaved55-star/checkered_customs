# Checkered Customs: interactive storefront

A fast, scroll-driven storefront for the Checkered Customs Shopify store. It holds all 590 products with their real photos, colours and prices. Ordering runs through the store's own design studio, quote pages and Shopify checkout.

- **3D best-sellers gallery:** a pinned section where scrolling slides products sideways, and the cards turn gently toward the centre. Animations use only GPU-friendly transform and opacity, with no smooth-scroll library, so scrolling stays native and responsive.
- **Real colour swatches:** hovering a swatch on a card shows that colour's photo. On the product page, picking a colour switches the image.
- **Apparel** (`cc-studio` tag) shows the store's "From $X with a 1-color print" price and links to the design studio, Quick order and Get a quote.
- **Promo products** (with a Quantity option) show their quantity tiers with per-piece prices, plus imprint notes. They're added to the cart, and the notes reach the order as the Shopify order note.
- **Shop page:** collections, brand filter, search, sorting and "show more".
- Respects `prefers-reduced-motion`. Grids animate with CSS scroll-driven animations, and browsers without support just show the content.

## Product data

`data/catalog.json` is created by the sync script. It reads the store's product feed, plus the theme's display prices, swatch colours and best sellers:

```bash
STOREFRONT_PASSWORD=... npm run sync   # while the store is password-protected
npm run sync                           # once the store is public
```

Commit the updated `data/catalog.json`, and Vercel redeploys automatically. The full catalog is only read at build time. The browser receives just the small listing data.

## Settings

- `src/lib/config.ts` holds the brand copy, the store page links (studio, quote, bundles…), homepage collections and industry bundles.
- Env `NEXT_PUBLIC_SHOPIFY_DOMAIN` sets the checkout domain (default `p0j2ik-6k.myshopify.com`). Set it to the client's custom domain once one is connected.
- Env `NEXT_PUBLIC_ALLOW_INDEXING=1` lets search engines index the site after launch. Until then, the preview is `noindex`.

## Develop

```bash
npm install
npm run dev
```
