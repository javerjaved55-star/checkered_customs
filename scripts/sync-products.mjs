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
  const res = await fetch(`https://${domain}/password`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ form_type: "storefront_password", utf8: "✓", password: pw }),
  });
  const cookies = res.headers.getSetCookie?.() ?? [];
  const jar = cookies.map((c) => c.split(";")[0]).join("; ");
  if (!jar.includes("storefront_digest")) throw new Error("Storefront password was not accepted.");
  return jar;
}

async function fromFeed() {
  const cookie = await login();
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

const csvIdx = process.argv.indexOf("--csv");
const result = csvIdx > -1 ? fromCsv(process.argv[csvIdx + 1]) : await fromFeed();
writeFileSync(out, JSON.stringify({ ...result, currency, syncedAt: new Date().toISOString() }, null, 2));
console.log(`Synced ${result.products.length} products from ${result.source} -> data/catalog.json`);
for (const p of result.products) console.log(`  - ${p.title} (${p.variants.length} variants, ${p.images.length} images)`);
