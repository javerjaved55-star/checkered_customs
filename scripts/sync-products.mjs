#!/usr/bin/env node
// Pulls every product from the Shopify store into data/catalog.json.
//
//   npm run sync                         -> public /products.json feed
//   STOREFRONT_PASSWORD=xxx npm run sync -> same, for a password-protected store
//   npm run sync -- --csv products.csv   -> from Admin > Products > Export (CSV)
//
// Env: SHOPIFY_DOMAIN (default p0j2ik-6k.myshopify.com), STORE_CURRENCY (default USD)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "data", "catalog.json");
const domain = process.env.SHOPIFY_DOMAIN || "p0j2ik-6k.myshopify.com";
const currency = process.env.STORE_CURRENCY || "USD";

const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

function finalize(p) {
  const avail = p.variants.filter((v) => v.available);
  const pool = avail.length ? avail : p.variants;
  const cheapest = pool.reduce((a, b) => (b.price < a.price ? b : a), pool[0]);
  return {
    ...p,
    price: cheapest?.price ?? 0,
    compareAtPrice: cheapest?.compareAtPrice && cheapest.compareAtPrice > cheapest.price ? cheapest.compareAtPrice : null,
    available: avail.length > 0,
  };
}

async function login() {
  const pw = process.env.STOREFRONT_PASSWORD;
  if (!pw) return "";
  const jar = new Map();
  const keep = (res) => (res.headers.getSetCookie?.() ?? []).forEach((c) => {
    const [kv] = c.split(";");
    const i = kv.indexOf("=");
    jar.set(kv.slice(0, i), kv.slice(i + 1));
  });
  const header = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
  keep(await fetch(`https://${domain}/password`, { redirect: "manual" }));
  const res = await fetch(`https://${domain}/password`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: header() },
    body: new URLSearchParams({ form_type: "storefront_password", utf8: "✓", password: pw }),
  });
  keep(res);
  const to = res.headers.get("location") || "";
  if (res.status !== 302 || to.includes("/password")) throw new Error("Storefront password was not accepted.");
  return header();
}

let cookie = "";

async function fromFeed() {
  cookie = await login();
  const products = [];
  for (let page = 1; page < 100; page++) {
    const res = await fetch(`https://${domain}/products.json?limit=250&page=${page}`, {
      headers: cookie ? { cookie } : {},
    });
    if (res.status === 401) throw new Error("Store is password protected: set STOREFRONT_PASSWORD or use --csv.");
    if (!res.ok) throw new Error(`products.json returned ${res.status}`);
    const { products: batch } = await res.json();
    if (!batch.length) break;
    for (const p of batch) {
      const imgById = Object.fromEntries(p.images.map((i) => [i.id, i.src]));
      products.push(
        finalize({
          id: p.id,
          handle: p.handle,
          title: p.title,
          vendor: p.vendor,
          type: p.product_type || "",
          tags: Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
          descriptionHtml: p.body_html || "",
          images: p.images.map((i) => ({ src: i.src, alt: i.alt || p.title })),
          options: p.options.map((o) => ({ name: o.name, values: o.values })),
          variants: p.variants.map((v) => ({
            id: v.id,
            title: v.title,
            price: Number(v.price),
            compareAtPrice: num(v.compare_at_price),
            available: v.available !== false,
            options: [v.option1, v.option2, v.option3].filter((o) => o !== null && o !== undefined),
            image: v.featured_image ? v.featured_image.src : imgById[v.image_id] ?? null,
          })),
        }),
      );
    }
  }
  return { source: "shopify", products };
}

// Minimal RFC 4180 CSV parser (handles quotes, commas and newlines in fields).
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
}

// The admin CSV export has no variant IDs, so cart links fall back to the product page.
function fromCsv(path) {
  const rows = parseCsv(readFileSync(path, "utf8").replace(/^﻿/, ""));
  const byHandle = new Map();
  let fakeId = 1;
  for (const r of rows) {
    const h = r["Handle"];
    if (!h) continue;
    if (!byHandle.has(h)) {
      byHandle.set(h, {
        id: fakeId++, handle: h, title: "", vendor: "", type: "", tags: [], descriptionHtml: "",
        images: [], options: [], variants: [], status: "active",
      });
    }
    const p = byHandle.get(h);
    if (r["Title"]) {
      p.title = r["Title"]; p.vendor = r["Vendor"]; p.type = r["Type"] || r["Product Category"]?.split(">").pop()?.trim() || "";
      p.tags = (r["Tags"] || "").split(",").map((t) => t.trim()).filter(Boolean);
      p.descriptionHtml = r["Body (HTML)"] || "";
      p.status = (r["Status"] || "active").toLowerCase();
      p.options = [1, 2, 3].map((n) => r[`Option${n} Name`]).filter(Boolean).map((name) => ({ name, values: [] }));
    }
    if (r["Image Src"] && !p.images.some((i) => i.src === r["Image Src"])) {
      p.images.push({ src: r["Image Src"], alt: r["Image Alt Text"] || p.title });
    }
    if (r["Variant Price"]) {
      const opts = [1, 2, 3].map((n) => r[`Option${n} Value`]).filter(Boolean);
      opts.forEach((v, i) => p.options[i] && !p.options[i].values.includes(v) && p.options[i].values.push(v));
      const inv = r["Variant Inventory Qty"];
      const policy = (r["Variant Inventory Policy"] || "deny").toLowerCase();
      p.variants.push({
        id: 0, title: opts.join(" / ") || "Default Title", price: Number(r["Variant Price"]),
        compareAtPrice: num(r["Variant Compare At Price"]),
        available: inv === "" || inv === undefined || policy === "continue" || Number(inv) > 0,
        options: opts, image: r["Variant Image"] || null,
      });
    }
  }
  const products = [...byHandle.values()]
    .filter((p) => p.status === "active" && p.title && p.variants.length)
    .map(({ status: _s, ...p }) => finalize(p)); // eslint-disable-line @typescript-eslint/no-unused-vars
  return { source: "csv", products };
}

// The theme's collection pages carry two things the JSON feed lacks: the "From $X" price
// shown to shoppers (decorated price for apparel, per-piece price for promo items) and
// the hex colour of each swatch. Read them so the new site matches the live store.
async function themeExtras() {
  const prices = {};
  const swatches = {};
  for (let page = 1; page < 200; page++) {
    const res = await fetch(`https://${domain}/collections/all?page=${page}`, { headers: cookie ? { cookie } : {} });
    if (!res.ok) break;
    const html = await res.text();
    const cards = html.split('<div class="bd">').slice(1);
    if (!cards.length) break;
    for (const card of cards) {
      const handle = card.match(/href="\/products\/([^"?]+)"/)?.[1];
      for (const [, hex, name] of card.matchAll(/background:(#[0-9a-fA-F]{3,6})" title="([^"]+)"/g)) {
        if (hex.toLowerCase() !== "#ccc") swatches[name.trim()] = hex.toLowerCase();
      }
      const pr = card.match(/class="pr"[^>]*>\s*From <b>\$([0-9.,]+)<\/b>\s*(?:<span[^>]*>)?([^<]*)/);
      if (handle && pr) prices[handle] = { from: Number(pr[1].replace(/,/g, "")), note: pr[2].trim() };
    }
  }
  const bestSellers = [];
  const res = await fetch(`https://${domain}/collections/best-sellers`, { headers: cookie ? { cookie } : {} });
  if (res.ok) for (const [, h] of (await res.text()).matchAll(/<h3><a href="\/products\/([^"?]+)/g)) bestSellers.push(h);
  return { prices, swatches, bestSellers };
}

// Photos are labelled "<title> - <colour> - <view>" (or "<title> - <colour>") in the
// product media. The site uses these to show each colour, and the studio its front/back/sides.
const hasColor = (p) => p.options.some((o) => /colou?r/i.test(o.name));
async function apparelViews(products) {
  const out = {};
  const todo = products.filter(hasColor);
  let i = 0;
  async function worker() {
    while (i < todo.length) {
      const p = todo[i++];
      try {
        const res = await fetch(`https://${domain}/products/${p.handle}.js`, { headers: cookie ? { cookie } : {} });
        if (!res.ok) continue;
        const j = await res.json();
        const views = {};
        for (const m of j.media || []) {
          const parts = (m.alt || "").split(" - ");
          if (parts.length < 2) continue;
          const view = parts.length >= 3 ? parts.pop().trim().toLowerCase() : "front";
          const color = parts.pop().trim();
          const src = m.src || m.preview_image?.src;
          if (!src) continue;
          views[color] ??= {};
          views[color][view] ??= src.startsWith("//") ? `https:${src}` : src;
        }
        if (Object.keys(views).length) out[p.handle] = views;
      } catch {}
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  return out;
}

// Swatch colours sampled from each colour's own photo, so the dot matches the garment.
// Takes the centre of the product, ignoring pixels that match the photo's background.
const SAMPLE_PREF = ["flat front", "product front", "front", "model 1 front"];
async function fetchImage(src) {
  const u = new URL(src.startsWith("//") ? `https:${src}` : src);
  u.searchParams.set("width", "120");
  try {
    const r = await fetch(u);
    if (r.ok) return Buffer.from(await r.arrayBuffer());
  } catch {}
  // Same file through the store's own domain (useful where cdn.shopify.com is unreachable).
  const file = u.pathname.split("/files/").pop();
  const r = await fetch(`https://${domain}/cdn/shop/files/${file}?width=120`);
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}
async function sampleHex(buf) {
  const { default: sharp } = await import("sharp");
  const N = 80;
  const { data } = await sharp(buf).resize(N, N, { fit: "fill" }).flatten({ background: "#ffffff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * N + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const corners = [[1, 1], [N - 2, 1], [1, N - 2], [N - 2, N - 2]].map(([x, y]) => px(x, y));
  const bg = [0, 1, 2].map((c) => corners.reduce((a, k) => a + k[c], 0) / 4);
  const all = [], fg = [];
  for (let y = Math.floor(N * 0.3); y < N * 0.7; y++)
    for (let x = Math.floor(N * 0.3); x < N * 0.7; x++) {
      const p = px(x, y);
      all.push(p);
      if (Math.hypot(p[0] - bg[0], p[1] - bg[1], p[2] - bg[2]) > 30) fg.push(p);
    }
  const pool = fg.length > all.length * 0.08 ? fg : all;
  const med = [0, 1, 2].map((c) => { const v = pool.map((p) => p[c]).sort((a, b) => a - b); return v[v.length >> 1]; });
  return "#" + med.map((v) => v.toString(16).padStart(2, "0")).join("");
}
async function sampleSwatches(products) {
  const jobs = [];
  for (const p of products) {
    const ci = p.options.findIndex((o) => /colou?r/i.test(o.name));
    if (ci < 0) continue;
    for (const color of p.options[ci].values) {
      const v = p.views?.[color] ?? {};
      const src = SAMPLE_PREF.map((k) => v[k]).find(Boolean) ?? Object.values(v)[0] ?? p.variants.find((x) => x.options[ci] === color && x.image)?.image;
      if (src) jobs.push({ p, color, src });
    }
  }
  let i = 0, done = 0;
  async function worker() {
    while (i < jobs.length) {
      const j = jobs[i++];
      try {
        const buf = await fetchImage(j.src);
        if (buf) { (j.p.swatchHex ??= {})[j.color] = await sampleHex(buf); done++; }
      } catch {}
    }
  }
  await Promise.all(Array.from({ length: 16 }, worker));
  return { done, total: jobs.length };
}

const csvIdx = process.argv.indexOf("--csv");
const result = csvIdx > -1 ? fromCsv(process.argv[csvIdx + 1]) : await fromFeed();
if (result.source === "shopify") {
  try {
    const { prices, swatches, bestSellers } = await themeExtras();
    result.bestSellers = bestSellers;
    for (const p of result.products) if (prices[p.handle]) p.fromPrice = prices[p.handle];
    result.swatches = swatches;
    const views = await apparelViews(result.products);
    for (const p of result.products) if (views[p.handle]) p.views = views[p.handle];
    console.log(`Colour photos for ${Object.keys(views).length} products`);
    const sw = await sampleSwatches(result.products);
    console.log(`Swatch colours sampled from photos: ${sw.done} of ${sw.total}`);
    console.log(`Theme prices for ${Object.keys(prices).length} products, ${Object.keys(swatches).length} swatch colours`);
  } catch (e) {
    console.warn("Could not read theme prices/swatches:", e.message);
  }
}
writeFileSync(out, JSON.stringify({ ...result, currency, syncedAt: new Date().toISOString() }));
console.log(`Synced ${result.products.length} products from ${result.source} -> data/catalog.json`);
