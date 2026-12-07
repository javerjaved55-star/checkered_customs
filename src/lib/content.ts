// Page copy, taken from the client's own Shopify pages.

export const steps = [
  { t: "Pick your products", d: "Choose garments, hats or promo items, or tell us what you need." },
  { t: "Send your logo", d: "Upload it or email it. We'll clean it up for free." },
  { t: "Approve your proof", d: "Free proof before we print." },
  { t: "We make it", d: "Then you pick up or we ship it to you." },
];

export type Service = { id: string; name: string; blurb: string; included: string[]; ideal: string; products: string; cta: { label: string; href: string }[] };

export const services: Service[] = [
  {
    id: "screen-printing", name: "Screen printing",
    blurb: "Bold, durable prints on tees, hoodies, long sleeves and more, run in our own shop. Choose your garment, add your logo and pick where it goes.",
    included: ["Printing on front, back, chest and sleeves", "Free logo cleanup and a proof before we print", "Mix sizes and colours in one order"],
    ideal: "Businesses, race teams, events, schools and clubs", products: "T-shirts, hoodies, crewnecks, long sleeves, tote bags",
    cta: [{ label: "Open design studio", href: "/customize" }, { label: "Get a quote", href: "/quote" }],
  },
  {
    id: "embroidery", name: "Embroidery",
    blurb: "Stitched logos that look sharp and last. A good fit for uniforms, hats and anything that needs a clean, professional finish.",
    included: ["Left chest, hat fronts, sides and backs", "We digitize your logo for stitching", "Proof before we stitch"],
    ideal: "Crews, restaurants, corporate teams and staff uniforms", products: "Hats, beanies, polos, quarter-zips, jackets, bags",
    cta: [{ label: "Shop hats", href: "/shop?c=headwear" }, { label: "Get a quote", href: "/quote" }],
  },
  {
    id: "contract-printing", name: "Contract printing",
    blurb: "Already have your blanks? Send them in with your artwork and we'll print or embroider them and send them back ready to sell.",
    included: ["Printing and embroidery on your supplied garments", "Quoted per job based on quantity and locations", "Proofs before production"],
    ideal: "Apparel brands, designers, merch companies and other print shops", products: "Your own tees, hoodies, hats and more",
    cta: [{ label: "Request a contract account", href: "/contract-printing#apply" }],
  },
  {
    id: "wholesale", name: "Wholesale accounts",
    blurb: "Ordering for a business on a regular basis or reselling? A wholesale account lets us set up pricing that fits how you order.",
    included: ["Pricing set up for your account", "Reorders made simple", "One contact for your orders"],
    ideal: "Resellers, businesses and organisations that order often", products: "Any apparel, headwear and promo products we carry",
    cta: [{ label: "Apply for wholesale", href: "/wholesale#apply" }],
  },
  {
    id: "design-help", name: "Design help, free logo cleanup & proof",
    blurb: "Send what you have, even a photo or a rough file. Our graphics team will clean up your logo for free, and you'll get a proof to approve before we print.",
    included: ["Free logo cleanup", "Help with placement and sizing", "A proof to approve before production"],
    ideal: "Anyone without print-ready artwork", products: "Every product we print or embroider",
    cta: [{ label: "Upload your logo", href: "/customize" }, { label: "Ask our graphics team", href: "/quote" }],
  },
  {
    id: "rush", name: "Rush orders",
    blurb: "Have a date you can't miss? Tell us when you need it when you ask for a quote and we'll tell you honestly what we can do before you order.",
    included: ["We check the schedule before you commit", "Clear answer on what's possible", "Proof still included"],
    ideal: "Events, races, tournaments and last-minute team orders", products: "Tees, hoodies, hats and promo items",
    cta: [{ label: "Ask about a rush order", href: "/quote?type=rush" }],
  },
  {
    id: "racewear", name: "Racewear & team apparel",
    blurb: "Shirts, hoodies and hats for drivers, crews, sponsors and fans, plus gear for sports teams. Start with a bundle or build your own.",
    included: ["Driver and sponsor designs", "Crew shirts, fan merch and hats", "Bundles for teams"],
    ideal: "Race teams, tracks, sports teams and leagues", products: "Tees, hoodies, trucker hats, performance tees",
    cta: [{ label: "See the racewear bundle", href: "/bundles/racewear" }, { label: "Teams & sports bundle", href: "/bundles/team-sports" }],
  },
];

export const faq = [
  { q: "Is there a minimum order?", a: "It depends on the product and how it's decorated. The design studio and product pages show pricing for the quantity you pick, and we'll tell you up front if anything has a minimum." },
  { q: "Will I see a proof before you print?", a: "Yes. You'll get a proof to approve before anything goes into production." },
  { q: "How long will my order take?", a: "It depends on the products, quantity and how busy the shop is. Tell us your date when you order or ask for a quote and we'll confirm what's realistic." },
  { q: "What artwork files should I send?", a: "Vector files (AI, EPS, PDF or SVG) work best, but PNG or JPG is fine. If your file isn't print-ready, our graphics team will clean it up for free." },
  { q: "Can you match a design we already use?", a: "Send us your current logo or a photo of the shirt and we'll work from it." },
];

export const tradeFaq = [
  { q: "Do I need to supply the garments?", a: "For contract printing, usually yes. If you'd rather we source them, choose “Source them for me” in the form." },
  { q: "What artwork do you need?", a: "Vector files (AI, EPS, PDF, SVG) or high-resolution PNGs work best. Email your art after you send the form." },
  { q: "Is there a minimum?", a: "It depends on the job. Tell us your quantities and we'll let you know." },
];

export const whyUs = [
  "Printing and embroidery from our own shop in St. Charles, MO",
  "Free proof before we print",
  "A real person reviews your art",
  "Price per piece drops as quantity goes up",
  "We reply within one business day",
];

export type BundleItem = { label: string; handle: string; area: string; method: "print" | "embroidery"; where: string };
export type Bundle = { slug: string; name: string; blurb: string; items: BundleItem[] };

export const bundles: Bundle[] = [
  {
    slug: "racewear", name: "Racewear Bundle", blurb: "Tee, hoodie and trucker hat for drivers, crew and fans",
    items: [
      { label: "Tee", handle: "gildan-5000-unisex-heavy-cotton-t-shirt", area: "full-front", method: "print", where: "Printing, full front" },
      { label: "Hoodie", handle: "independent-trading-co-ss4500-unisex-8-5-oz-midweight-hooded-sweatshirt", area: "full-front", method: "print", where: "Printing, full front" },
      { label: "Trucker hat", handle: "richardson-112-snapback-trucker-cap", area: "front", method: "embroidery", where: "Embroidery, front panel" },
    ],
  },
  {
    slug: "construction", name: "Construction & Workwear Bundle", blurb: "Hi-vis tee, Carhartt hoodie and beanie for your job site crew",
    items: [
      { label: "Hi-vis tee", handle: "cornerstone-ansi-107-class-3-short-sleeve-snag-resistant-reflective-t-shirt", area: "full-back", method: "print", where: "Printing, full back" },
      { label: "Work hoodie", handle: "carhartt-ctk121-midweight-hooded-sweatshirt", area: "left-chest", method: "embroidery", where: "Embroidery, left chest" },
      { label: "Beanie", handle: "carhartt-ct104597-watch-cap-2-0", area: "front", method: "embroidery", where: "Embroidery, front cuff" },
    ],
  },
  {
    slug: "restaurant", name: "Restaurant & Hospitality Bundle", blurb: "Polo, tee and cap for front and back of house",
    items: [
      { label: "Polo", handle: "port-authority-core-classic-pique-polo", area: "left-chest", method: "embroidery", where: "Embroidery, left chest" },
      { label: "Tee", handle: "port-company-core-cotton-tee", area: "left-chest", method: "print", where: "Printing, left chest" },
      { label: "Cap", handle: "valucap-2260-cotton-twill-cap", area: "front", method: "embroidery", where: "Embroidery, front panel" },
    ],
  },
  {
    slug: "team-sports", name: "Teams & Sports Bundle", blurb: "Performance tee, hoodie and drawstring bag for players and coaches",
    items: [
      { label: "Performance tee", handle: "sport-tek-posicharge-competitor-tee", area: "full-front", method: "print", where: "Printing, full front" },
      { label: "Hoodie", handle: "gildan-18500-unisex-heavy-blend-hooded-sweatshirt", area: "full-front", method: "print", where: "Printing, full front" },
      { label: "Drawstring bag", handle: "liberty-bags-8881-drawstring-pack-with-durocord", area: "front", method: "print", where: "Printing, front" },
    ],
  },
  {
    slug: "corporate-events", name: "Corporate & Events Bundle", blurb: "Polo, quarter-zip and tote for staff, events and trade shows",
    items: [
      { label: "Polo", handle: "port-authority-silk-touch-polo", area: "left-chest", method: "embroidery", where: "Embroidery, left chest" },
      { label: "Quarter-zip", handle: "port-company-fan-favorite-fleece-1-4-zip-pullover-sweatshirt", area: "left-chest", method: "embroidery", where: "Embroidery, left chest" },
      { label: "Tote", handle: "port-authority-ideal-twill-convention-tote", area: "front", method: "print", where: "Printing, front" },
    ],
  },
];
