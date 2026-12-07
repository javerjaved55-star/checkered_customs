# Checkered Customs: interactive storefront

A fast, scroll-driven storefront for the Checkered Customs Shopify store. It holds all 590 products with their real photos, colours and prices. Ordering runs through the store's own design studio, quote pages and Shopify checkout.

- **3D best-sellers gallery:** a pinned section where scrolling slides products sideways, and the cards turn gently toward the centre. Animations use only GPU-friendly transform and opacity, with no smooth-scroll library, so scrolling stays native and responsive.
- **Real colour swatches:** hovering a swatch on a card shows that colour's photo. On the product page, picking a colour switches the image.
- **Apparel** (`cc-studio` tag) shows the store's "From $X with a 1-color print" price and links to the design studio, Quick order and Get a quote.
- **Promo products** (with a Quantity option) show their quantity tiers with per-piece prices, plus imprint notes. They're added to the cart, and the notes reach the order as the Shopify order note.
- **Design studio** (`/customize/<product>`): customers drop their logo straight onto the garment, drag, resize and rotate it inside the real print areas, remove a plain background, add text, pick colour, front/back/sleeve views and sizes, and see the live price. Pricing, print areas and cart lines are a port of the store's own studio (`cc-core.js` / `studio.js`), so a design becomes the same cart: garment sizes, print or embroidery fees per location, and setup or digitizing.
- **Shop page:** collections, brand filter, search, sorting and "show more".
- Respects `prefers-reduced-motion`. Grids animate with CSS scroll-driven animations, and browsers without support just show the content.

## Product data

`data/catalog.json` is created by the sync script. It reads the store's product feed, plus the theme's display prices, swatch colours and best sellers:

```bash
STOREFRONT_PASSWORD=... npm run sync   # while the store is password-protected
npm run sync                           # once the store is public
```

Commit the updated `data/catalog.json`, and Vercel redeploys automatically. The full catalog is only read at build time. The browser receives just the small listing data.

## Design studio setup

- **Logo uploads:** in Vercel, go to Storage → Create → Blob, choose **public** access and connect it to this project, then redeploy. Customer artwork and a mockup of each design go there, and their links are included on the order. Until then, the studio still works and the order says the customer will email their artwork.
- **Per-line properties (optional):** set `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` to a Storefront API public access token (from Shopify's Headless channel). Checkout then keeps each line's Design ID, placement and artwork links as line-item properties, exactly like the store's own studio. Without the token, everything goes through a Shopify cart link, and the design details go in the order note.

## Pages and forms

Every page lives on this site: about, services, contract printing, wholesale, bundles (with a builder for each), quote, contact, reorder, brands and policies (`data/policies.json`, copied from the store). Old store URLs such as `/pages/inquiry` redirect to their new pages. Only checkout (payment) is handed to Shopify.

Forms post to `/api/inquiry`, which delivers them through the store's own Shopify contact form. They land in the same inbox as before. If Shopify refuses a message (for example while the store is password-protected), the visitor sees the client's email and phone, with the message pre-filled in an email.

## Colours

`npm run sync` also reads every product's photo labels ("<title> - <colour> - <view>"), so each colour shows its own photos. It samples each garment colour's swatch from its photo (this needs `sharp`, a dev dependency). Colours without any photo in Shopify are labelled on the product page.

## Settings

- `src/lib/config.ts` holds the brand copy, the store page links (studio, quote, bundles…), homepage collections and industry bundles.
- Env `NEXT_PUBLIC_SHOPIFY_DOMAIN` sets the checkout domain (default `p0j2ik-6k.myshopify.com`). Set it to the client's custom domain once one is connected.
- Env `NEXT_PUBLIC_ALLOW_INDEXING=1` lets search engines index the site after launch. Until then, the preview is `noindex`.

## Develop

```bash
npm install
npm run dev
```

## Shopify theme sections

`shopify/` holds a separate set of Online Store 2.0 sections (hero, 3D gallery, paint-splash product showcase, shop the look, team kit builder…) that bring these interactive features into a regular Shopify theme, without the design studio. See `shopify/README.md`.
