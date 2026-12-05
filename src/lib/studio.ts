// Pricing, print areas and cart lines for the design studio.
// A faithful port of the live store's own studio rules (theme assets cc-core.js and
// studio.js), so a design priced here becomes the same cart the store itself builds.

// ---- price tables (dollars per piece) ---------------------------------------------
const SP_T: [number, number][] = [[1, 11], [12, 23], [24, 47], [48, 71], [72, 143], [144, 287], [288, 499], [500, 749], [750, 999], [1000, 1199], [1200, 2499], [2500, 3499], [3500, 4999], [5000, 9999], [10000, 1e9]];
const PR = [10, 5, 3.06, 2.48, 1.98, 1.47, 1.26, 1.07, 0.9, 0.83, 0.71, 0.63, 0.56, 0.48, 0.41];
const PRL = [26, 13.95, 10, 10, 9, 7.5, 6.5, 4.5, 3.75, 3.75, 3, 2.25, 2.25, 2, 2];
const SETUP_PRINT = 2000; // cents, per print location
const SETUP_EMB = 2500; // cents, once per design with embroidery
const EM_T: [number, number][] = [[1, 3], [4, 11], [12, 23], [24, 71], [72, 143], [144, 249], [250, 499], [500, 749], [750, 999], [1000, 1e9]];
const EM: [number, string, number[]][] = [
  [5000, "Up to 5,000", [20.78, 14.16, 7.55, 6.24, 5.52, 4.56, 4.02, 3.83, 3.72, 3.65]],
  [6000, "5,001-6,000", [21.2, 14.58, 7.97, 6.93, 5.78, 4.77, 4.31, 4.1, 3.99, 3.92]],
  [7000, "6,001-7,000", [21.75, 15.14, 8.52, 7.55, 6.21, 5.13, 4.71, 4.49, 4.37, 4.29]],
  [8000, "7,001-8,000", [22.29, 15.68, 9.06, 7.86, 6.63, 5.49, 5.12, 4.86, 4.76, 4.68]],
  [9000, "8,001-9,000", [23.39, 16.77, 10.16, 8.42, 7.08, 5.84, 5.52, 5.25, 5.15, 5.07]],
  [10000, "9,001-10,000", [24.36, 17.75, 11.13, 8.94, 7.5, 6.2, 5.84, 5.57, 5.46, 5.37]],
];
const EM_X = [1.5, 1.13, 0.75, 0.53, 0.45, 0.38, 0.33, 0.3, 0.29, 0.27];
export const STITCH_OPTIONS = [5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000];

const ti = (t: [number, number][], q: number) => {
  for (let i = 0; i < t.length; i++) if (q >= t[i][0] && q <= t[i][1]) return i;
  return t.length - 1;
};
const tl = (t: [number, number][], q: number) => {
  const r = t[ti(t, q)];
  return (r[1] >= 1e9 ? `${r[0]}+` : `${r[0]}-${r[1]}`) + " pcs";
};
const emRow = (st: number) => EM.find((r) => st <= r[0]) ?? EM[EM.length - 1];

export type Method = "print" | "embroidery";
export type PrintSize = "standard" | "large";
export type UsedLoc = { id: string; label: string; method: Method; psize: PrintSize; stitches: number };

export const decoLabel = (l: UsedLoc) => (l.method === "embroidery" ? "Embroidery" : `Printing - ${l.psize === "large" ? "Large" : "Standard"}`);

export function decoPrice(l: UsedLoc, q: number) {
  if (l.method === "embroidery") {
    const st = Math.max(1, l.stitches || 5000);
    const r = emRow(Math.min(st, 10000));
    const j = ti(EM_T, q);
    const x = Math.max(0, Math.ceil((st - 10000) / 1000));
    return r[2][j] + x * EM_X[j];
  }
  return (l.psize === "large" ? PRL : PR)[ti(SP_T, q)];
}

export const nextBreak = (q: number) => SP_T.find((t) => q < t[0])?.[0] ?? 0;

export type SizeLine = { size: string; qty: number; blankCents: number; variantId: number };

export function quote(lines: SizeLine[], locs: UsedLoc[]) {
  const ls = lines.filter((s) => s.qty > 0);
  const q = ls.reduce((a, s) => a + s.qty, 0);
  let dpp = q ? locs.reduce((a, l) => a + decoPrice(l, q), 0) : 0;
  dpp = Math.round(dpp * 100) / 100;
  const blank = ls.reduce((a, s) => a + s.blankCents * s.qty, 0);
  const deco = Math.round(dpp * 100) * q;
  const printLocs = locs.filter((l) => l.method !== "embroidery").length;
  const setupPrint = SETUP_PRINT * printLocs;
  const setupEmb = locs.some((l) => l.method === "embroidery") ? SETUP_EMB : 0;
  const total = blank + deco + setupPrint + setupEmb;
  const next = nextBreak(q);
  // "Add N more to save $X/ea" — the same nudge the live studio shows.
  const saveEach = q && next ? locs.reduce((a, l) => a + decoPrice(l, q), 0) - locs.reduce((a, l) => a + decoPrice(l, next), 0) : 0;
  return { q, dpp, blank, deco, setupPrint, setupEmb, printLocs, total, each: q ? Math.round(total / q) : 0, next, saveEach };
}

// ---- garment kinds and print areas -------------------------------------------------
export type Kind = "hat" | "beanie" | "bag" | "nosleeve" | "shirt";
export type View = "front" | "back" | "left" | "right";
export type Area = { id: string; label: string; view: View; box: { x: number; y: number; w: number; h: number }; maxW: number; maxH: number; big?: boolean };

export function kindOf(type: string, title: string): Kind {
  const t = `${type} ${title}`;
  if (/Hats/.test(type)) return "hat";
  if (/Beanies/.test(type)) return "beanie";
  if (/Bags/.test(type)) return "bag";
  if (/tank|vest/i.test(t)) return "nosleeve";
  return "shirt";
}

const longSleeve = (type: string, title: string) =>
  /Long Sleeve|Hoodies|Crewnecks|Zip-Ups|Quarter-Zips|Jackets|Button-Ups/.test(type) || /long sleeve/i.test(title);

export function areasFor(type: string, title: string): Area[] {
  const k = kindOf(type, title);
  if (k === "hat")
    return [
      { id: "front", label: "Front panel", view: "front", box: { x: 0.3, y: 0.23, w: 0.4, h: 0.4 }, maxW: 4.5, maxH: 2.5 },
      { id: "back", label: "Back", view: "back", box: { x: 0.38, y: 0.42, w: 0.24, h: 0.12 }, maxW: 3, maxH: 1.5 },
      { id: "left", label: "Left side", view: "left", box: { x: 0.38, y: 0.36, w: 0.26, h: 0.14 }, maxW: 2.5, maxH: 1.5 },
      { id: "right", label: "Right side", view: "right", box: { x: 0.36, y: 0.36, w: 0.26, h: 0.14 }, maxW: 2.5, maxH: 1.5 },
    ];
  if (k === "beanie") return [{ id: "front", label: "Front cuff", view: "front", box: { x: 0.32, y: 0.55, w: 0.36, h: 0.16 }, maxW: 4, maxH: 2 }];
  if (k === "bag")
    return [
      { id: "front", big: true, label: "Front", view: "front", box: { x: 0.3, y: 0.38, w: 0.4, h: 0.38 }, maxW: 10, maxH: 10 },
      { id: "back", big: true, label: "Back", view: "back", box: { x: 0.3, y: 0.38, w: 0.4, h: 0.38 }, maxW: 10, maxH: 10 },
    ];
  const long = longSleeve(type, title);
  const a: Area[] = [
    { id: "full-front", big: true, label: "Full front", view: "front", box: { x: 0.34, y: 0.24, w: 0.32, h: 0.4 }, maxW: 12, maxH: 15 },
    { id: "left-chest", label: "Left chest", view: "front", box: { x: 0.55, y: 0.26, w: 0.1, h: 0.1 }, maxW: 4, maxH: 4 },
    { id: "right-chest", label: "Right chest", view: "front", box: { x: 0.35, y: 0.26, w: 0.1, h: 0.1 }, maxW: 4, maxH: 4 },
    { id: "full-back", big: true, label: "Full back", view: "back", box: { x: 0.34, y: 0.2, w: 0.32, h: 0.4 }, maxW: 12, maxH: 15 },
  ];
  if (k === "shirt") {
    // Real box depends on the photo; see areaBox().
    const box = { x: 0.43, y: 0.2, w: 0.14, h: 0.14 };
    a.push(
      { id: "left-sleeve", label: "Left sleeve", view: "left", box, maxW: 3.5, maxH: long ? 12 : 4 },
      { id: "right-sleeve", label: "Right sleeve", view: "right", box, maxW: 3.5, maxH: long ? 12 : 4 },
    );
  }
  return a;
}

export const defaultPrintSize = (a: Area, kind: Kind): PrintSize => (kind === "bag" || /full (front|back)/i.test(a.label) ? "large" : "standard");

// Photo names in the store: "<title> - <colour> - <view>". Same preference order as the live studio.
const PREF: Record<View, string[]> = {
  front: ["flat front", "front", "product front", "model 1 front"],
  back: ["flat back", "product back", "model 1 back", "back"],
  left: ["product left", "flat direct-side", "flat side", "model 1 side", "flat left"],
  right: ["product right", "flat direct-side", "flat side", "model 1 side", "flat right"],
};
// mode tells the studio how the sleeve print box sits on this photo (see sleeveBox).
export type ViewPhoto = { src: string; mirror: boolean; mode: "exact" | "side" | "front" };

export function pickViews(byLabel: Record<string, string>, kind: Kind): Partial<Record<View, ViewPhoto>> {
  const pick = (v: View) => PREF[v].map((p) => byLabel[p]).find(Boolean);
  const front = pick("front") ?? Object.values(byLabel)[0];
  const out: Partial<Record<View, ViewPhoto>> = {};
  if (front) out.front = { src: front, mirror: false, mode: "exact" };
  const back = pick("back");
  if (back) out.back = { src: back, mirror: false, mode: "exact" };
  for (const v of ["left", "right"] as const) {
    const exact = byLabel[`product ${v}`] ?? byLabel[`flat ${v}`];
    if (exact) { out[v] = { src: exact, mirror: false, mode: "exact" }; continue; }
    if (byLabel["flat direct-side"]) { out[v] = { src: byLabel["flat direct-side"], mirror: v === "right", mode: "side" }; continue; }
    if (kind === "hat") {
      const other = byLabel[v === "left" ? "product right" : "product left"];
      if (other) { out[v] = { src: other, mirror: true, mode: "exact" }; continue; }
      if (byLabel["flat side"]) { out[v] = { src: byLabel["flat side"], mirror: v === "right", mode: "side" }; continue; }
    }
    if (front) out[v] = { src: front, mirror: false, mode: "front" };
  }
  return out;
}

type Box = Area["box"];
const SIDE_BOX: Record<string, Box> = { short: { x: 0.43, y: 0.17, w: 0.14, h: 0.14 }, long: { x: 0.44, y: 0.2, w: 0.12, h: 0.46 }, heavy: { x: 0.43, y: 0.24, w: 0.13, h: 0.4 } };
const FRONT_BOX: Record<string, Box> = { short: { x: 0.16, y: 0.21, w: 0.11, h: 0.1 }, long: { x: 0.15, y: 0.3, w: 0.09, h: 0.3 }, heavy: { x: 0.13, y: 0.34, w: 0.09, h: 0.28 } };
const flipBox = (b: Box): Box => ({ x: 1 - b.x - b.w, y: b.y, w: b.w, h: b.h });
const sleeveCls = (type: string, title: string) =>
  /Hoodies|Crewnecks|Zip-Ups|Quarter-Zips|Jackets|Sweatshirts|Fleece/.test(type) || /hood|crewneck|sweatshirt|fleece|1\/4|quarter-zip|jacket/i.test(title)
    ? "heavy"
    : longSleeve(type, title) ? "long" : "short";

// Where the print box sits for a sleeve, given the photo the colour actually has.
export function areaBox(a: Area, photo: ViewPhoto | undefined, type: string, title: string): Box {
  if (!a.id.endsWith("-sleeve") || !photo) return a.box;
  const side = a.view as "left" | "right";
  const c = sleeveCls(type, title);
  if (photo.mode === "front") return side === "right" ? FRONT_BOX[c] : flipBox(FRONT_BOX[c]);
  return photo.mirror ? flipBox(SIDE_BOX[c]) : SIDE_BOX[c];
}

const SIZE_ORDER = ["NB", "6M", "12M", "18M", "24M", "2T", "3T", "4T", "5T", "XXS", "XS", "YXS", "YS", "YM", "YL", "YXL", "S", "M", "L", "XL", "2XL", "XXL", "3XL", "4XL", "5XL", "6XL", "OSFA", "S/M", "M/L", "L/XL"];
export const sortSizes = (a: string[]) => [...a].sort((x, y) => { const i = SIZE_ORDER.indexOf(x), j = SIZE_ORDER.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });

// ---- cart lines --------------------------------------------------------------------
export type FeeVariants = Record<string, { id: number; options: string[] }[]>;
export type CartItem = { variantId: number; qty: number; properties: Record<string, string> };

function varBy(fees: FeeVariants, handle: string, o1: string, o2?: string) {
  const v = (fees[handle] || []).find((x) => x.options[0] === o1 && (!o2 || x.options[1] === o2));
  if (!v) throw new Error(`Price option missing: ${o1}${o2 ? ` / ${o2}` : ""}`);
  return v.id;
}

// Mirrors CC.designItems: one garment line per size, one decoration fee line per location,
// plus setup / digitizing, all tagged with the same Design ID.
export function designItems(
  d: { id: string; title: string; color: string; lines: SizeLine[]; locs: UsedLoc[]; props: Record<string, string> },
  fees: FeeVariants,
): CartItem[] {
  const q = d.lines.reduce((a, s) => a + (s.qty > 0 ? s.qty : 0), 0);
  const tag = { "Design ID": d.id, _design: d.id };
  const where = d.locs.map((l) => `${l.label} (${decoLabel(l)})`).join(", ");
  const items: CartItem[] = [];
  d.lines.forEach((s) => {
    if (s.qty > 0) items.push({ variantId: s.variantId, qty: s.qty, properties: { Decoration: where, "Garment colour": d.color, ...d.props, ...tag } });
  });
  let prints = 0;
  let emb = false;
  d.locs.forEach((l) => {
    const pr = { Placement: l.label, For: `${d.title} / ${d.color}`, ...tag };
    if (l.method === "embroidery") {
      emb = true;
      const st = Math.max(1, l.stitches || 5000);
      const r = emRow(Math.min(st, 10000));
      items.push({ variantId: varBy(fees, "studio-embroidery", r[1], tl(EM_T, q)), qty: q, properties: pr });
      const x = Math.max(0, Math.ceil((st - 10000) / 1000));
      if (x) items.push({ variantId: varBy(fees, "studio-embroidery", "Extra 1,000 stitches", tl(EM_T, q)), qty: x * q, properties: pr });
    } else {
      prints++;
      items.push({ variantId: varBy(fees, l.psize === "large" ? "studio-printing-large" : "studio-printing", tl(SP_T, q)), qty: q, properties: pr });
    }
  });
  const fp = { For: `${d.title} / ${d.color}`, ...tag };
  if (prints) items.push({ variantId: varBy(fees, "studio-setup-fee", "Printing setup (per location)"), qty: prints, properties: fp });
  if (emb) items.push({ variantId: varBy(fees, "studio-setup-fee", "Embroidery digitizing"), qty: 1, properties: fp });
  return items;
}

export const newDesignId = () => "CC-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase();

// Swatch colours exactly as the live store computes them.
const HEX: [RegExp, string][] = [
  [/black|jet/, "#111"], [/white/, "#fff"], [/navy/, "#1f2a44"], [/royal/, "#2554c7"], [/carolina|sky|light blue|baby blue/, "#7fb2e0"],
  [/aqua|turquoise|teal/, "#2aa7a7"], [/charcoal|graphite|dark grey|dark gray|steel|dark heather/, "#4a4a4a"], [/ash|silver|light grey|light gray|white heather/, "#d4d4d4"],
  [/heather|grey|gray|oxford/, "#9a9a9a"], [/maroon|cardinal|burgundy|wine|garnet/, "#6d1f2a"], [/red|cherry|scarlet/, "#c8102e"], [/orange|texas/, "#f26b1d"],
  [/gold|yellow|daisy|mustard/, "#f2c230"], [/forest|hunter|dark green/, "#1e4d2b"], [/military|olive|moss/, "#5b6236"], [/lime|safety green|neon/, "#9be22d"],
  [/kelly|irish|green|mint/, "#2e9b4f"], [/purple|violet|lavender|orchid/, "#5b2d8a"], [/pink|berry|fuchsia|azalea|raspberry/, "#e75b9b"],
  [/brown|chocolate|coffee|espresso/, "#5a3b26"], [/khaki|tan|sand|natural|cream|oatmeal|ivory|stone|pepper|bone/, "#d8c9a8"], [/blue|sapphire|cobalt/, "#2f7fc1"],
];
export function storeHex(name: string) {
  const n = (name || "").toLowerCase();
  return HEX.find(([re]) => re.test(n))?.[1] ?? "#ccc";
}
