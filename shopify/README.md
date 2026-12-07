# Prove It: interactive Shopify sections

Drop-in Online Store 2.0 sections that bring the Checkered Customs storefront's interactive features to a Shopify theme. The design studio is not included. They work in Dawn and other OS 2.0 themes. Every heading, button, colour and product is editable in the theme editor.

| Section | What it does |
| --- | --- |
| **PI · Intro + race bar** | On the first visit in a session, the logo spins in, the name drops in letter by letter and the screen breaks into tiles. Every internal link click runs a sprint bar along the top of the page. |
| **PI · Hero** | The headline words rise in one by one, with an outlined second line. Three product cards float in layers that follow the mouse at different depths, and a perspective "track" floor moves underneath. There's also a spinning badge, and you can add a background photo or video. |
| **PI · Ticker** | A tilted marquee band that pauses on hover. |
| **PI · 3D scroll gallery** | The section pins while the shopper scrolls. The product row slides sideways, each card turns toward the centre in 3D, and a progress bar fills. |
| **PI · Collection tiles** | A bento grid with normal, wide or tall tiles, a photo or video on each, and product counts. |
| **PI · Product tabs** | Product grids under tabs (New, Best sellers, Sale…). |
| **PI · Product showcase** | Clicking a colour swatch changes the photo with a **paint splash** that floods out from the swatch. It also has a zoom lens, thumbnails, sizes that grey out when sold out, and a sticky add-to-cart pill. It works as a featured product on any page or as the main section of a product page. |
| **PI · Shop the look** | Pulsing hotspots on a lifestyle photo. Each product can be added on its own, or the whole look in one click. |
| **PI · Steps + stats** | Numbered steps and count-up numbers. |
| **PI · Team kit builder** | The shopper sets a number of players, picks colours, and taps **Fill for players** to spread sizes (S–2XL) in a typical team mix. A live total and a team-pricing meter update as they go, and one button adds the whole kit to the cart, with each line tagged with a Kit ID. |

All product cards (gallery, tabs) have a **3D tilt with a light glare**, show the second photo on hover, **preview each colour's photo** when the shopper hovers a swatch, and have a **quick-add size picker**.

## Install

1. In Shopify, go to **Online Store → Themes → … → Duplicate** your theme, then **Edit code** on the copy.
2. Upload or create the files, keeping the folders:
   - `assets/proveit.css`, `assets/proveit.js`
   - `snippets/pi-assets.liquid`, `pi-product-card.liquid`, `pi-option-index.liquid`, `pi-swatch-color.liquid`
   - every file in `sections/`
3. **Home page:** open the theme editor and use **Add section** to add any "PI ·" section. You can also replace `templates/index.json` with the one here to get the whole layout at once (keep a copy of your old file first).
4. **Product page:** add `templates/product.proveit.json`, then on a product go to **Theme template → product.proveit**. Or add "PI · Product showcase" to your existing product template and leave its *Product* setting empty.
5. Pick your collections and products in each section, and set the colours to your brand (the default accent is `#ff4d1a`).

The Shopify CLI also works: copy the folders into your theme and run `shopify theme push`.

## Good to know

- **Swatch colours** come from Shopify's own swatch settings when they're set (Settings → Metafields → Product option swatches). Otherwise the colour is guessed from the name, and about 70 common sportswear colours are mapped, such as "Heather Grey", "Royal" and "Kelly Green". To add more, edit the list in `snippets/pi-swatch-color.liquid`.
- **Colour photos:** assign a photo to each colour's variants in Shopify. The cards' hover preview and the paint splash use those photos.
- **Cart:** items are added through `/cart/add.js`. In Dawn-based themes the cart drawer opens and the cart count updates. In other themes a small toast appears with a "View cart" link, and a `pi:cart:added` event is fired for your theme or apps.
- **Team pricing:** the kit builder's meter only displays the threshold. To give the actual discount, create an automatic quantity discount in **Shopify → Discounts**.
- **Fonts:** Anton (headlines) and Inter (text) load from Google Fonts in `snippets/pi-assets.liquid`. To use your theme's own fonts, delete that `<link>` line and change `--pi-display` / `--pi-body` at the top of `proveit.css`.
- **Motion** uses only transform and opacity. With *reduce motion* turned on, the intro is skipped, the marquee stops and the 3D gallery becomes a normal swipeable row.
- No apps or libraries are needed. The script is about 38 KB unminified and has no dependencies.
