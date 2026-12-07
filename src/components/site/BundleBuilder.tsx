"use client";

import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import { useCart } from "../CartProvider";
import PaintSwap, { type Splash } from "../PaintSwap";
import { Dot } from "../Swatches";
import { img } from "@/lib/img";
import { money } from "@/lib/money";
import type { StudioProduct } from "@/lib/types";
import type { Bundle } from "@/lib/content";
import { decoLabel, defaultPrintSize, designItems, kindOf, newDesignId, quote, type FeeVariants, type SizeLine, type UsedLoc } from "@/lib/studio";

type ItemState = { color: string; qty: Record<string, number>; file: File | null; splash: Splash | null };

export default function BundleBuilder({ bundle, products, fees }: { bundle: Bundle; products: StudioProduct[]; fees: FeeVariants }) {
  const { addDesign } = useCart();
  const [people, setPeople] = useState(10);
  const [items, setItems] = useState<ItemState[]>(() =>
    products.map((p) => ({ color: p.colors.find((c) => p.variants.some((v) => v.color === c.name && v.available))?.name ?? p.colors[0]?.name ?? "Default", qty: {}, file: null, splash: null })),
  );
  const [logo, setLogo] = useState<File | null>(null);
  const [perItem, setPerItem] = useState(false);
  const [emailLater, setEmailLater] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [uploadsOn, setUploadsOn] = useState(false);

  useEffect(() => {
    fetch("/api/upload").then((r) => r.json()).then((j) => setUploadsOn(Boolean(j.enabled))).catch(() => {});
  }, []);

  const patch = (i: number, p: Partial<ItemState>) => setItems((all) => all.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const calc = products.map((p, i) => {
    const it = items[i];
    const def = bundle.items[i];
    const area = p.areas.find((a) => a.id === def.area) ?? p.areas[0];
    const sizes = p.sizes.filter((s) => p.variants.some((v) => v.color === it.color && v.size === s));
    const vfor = (s: string) => p.variants.find((v) => v.color === it.color && v.size === s);
    const lines: SizeLine[] = sizes.map((s) => ({ size: s, qty: it.qty[s] || 0, blankCents: vfor(s)?.cents ?? 0, variantId: vfor(s)?.id ?? 0 }));
    const loc: UsedLoc = { id: area.id, label: area.label, method: def.method, psize: defaultPrintSize(area, kindOf(p.type, p.title)), stitches: 5000 };
    return { p, it, def, area, sizes, vfor, lines, loc, q: quote(lines, [loc]) };
  });
  const total = calc.reduce((a, c) => a + c.q.total, 0);
  const pieces = calc.reduce((a, c) => a + c.q.q, 0);

  // One tap: give everyone an item in the most common sizes.
  const autoFill = (i: number) => {
    const c = calc[i];
    const pref = ["M", "L", "XL", "S", "2XL", "OSFA", "One size", c.sizes[0]];
    const order = pref.filter((s) => c.sizes.includes(s) && c.vfor(s)?.available);
    if (!order.length) return;
    const split = [0.3, 0.35, 0.2, 0.1, 0.05];
    const qty: Record<string, number> = {};
    let left = people;
    order.slice(0, 5).forEach((s, k, arr) => {
      const n = k === arr.length - 1 ? left : Math.round(people * (split[k] ?? 0));
      qty[s] = Math.max(0, Math.min(left, n));
      left -= qty[s];
    });
    if (left > 0) qty[order[0]] += left;
    patch(i, { qty });
  };

  const addAll = async () => {
    setMsg("");
    if (!pieces) return setMsg("Add sizes for at least one item (tip: use “Fill for N people”).");
    const art = (i: number) => (perItem ? items[i].file : logo);
    if (!emailLater && calc.some((c, i) => c.q.q && !art(i))) return setMsg("Upload your logo, or tick “I’ll email my logo after checkout”.");
    const bundleId = newDesignId();
    try {
      const urls = new Map<File, string>();
      for (const [i, c] of calc.entries()) {
        if (!c.q.q) continue;
        const f = art(i);
        const props: Record<string, string> = { Bundle: `${bundle.name} (${bundleId})` };
        if (f && uploadsOn) {
          if (!urls.has(f)) {
            setBusy(`Uploading ${f.name}…`);
            try {
              const b = await upload(`artwork/${bundleId}-${f.name.replace(/[^\w.\-]+/g, "-").slice(-60)}`, f, { access: "public", handleUploadUrl: "/api/upload" });
              urls.set(f, b.url);
            } catch {}
          }
        }
        const url = f ? urls.get(f) : undefined;
        if (url) props[`Artwork - ${c.area.label}`] = url;
        else props.Artwork = "Customer will email artwork after checkout";
        props[`Size - ${c.area.label}`] = "Up to the shop";
        const id = `${bundleId}-${i + 1}`;
        const sizesText = c.lines.filter((s) => s.qty > 0).map((s) => `${s.size}×${s.qty}`).join(", ");
        const itemsOut = designItems({ id, title: c.p.title, color: c.it.color, lines: c.lines, locs: [c.loc], props }, fees);
        addDesign({
          id,
          handle: c.p.handle,
          title: `${c.def.label} · ${c.p.title}`,
          color: c.it.color,
          thumb: img(c.p.views[c.it.color]?.front?.src ?? c.p.colors[0]?.image, 300),
          pieces: c.q.q,
          totalCents: c.q.total,
          summary: [sizesText, `${bundle.name} · ${c.def.where}`],
          items: itemsOut,
          noteText: [`Design ${id} (${bundle.name}): ${c.p.title} / ${c.it.color}`, `Sizes: ${sizesText}`, `Decoration: ${c.loc.label} (${decoLabel(c.loc)})`, ...Object.entries(props).map(([k, v]) => `${k}: ${v}`)].join("\n"),
        });
      }
      setDone(true);
      setTimeout(() => setDone(false), 2200);
    } catch (e) {
      setMsg(`Could not add to cart: ${(e as Error).message}`);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. people */}
      <section className="panel flex flex-wrap items-center justify-between gap-4">
        <h2 className="panel-h !mb-0"><span className="num">1</span> How many people?</h2>
        <div className="flex items-center rounded-full border border-white/15">
          <button className="px-5 py-3 text-xl" onClick={() => setPeople((n) => Math.max(1, n - 1))} aria-label="Fewer people">−</button>
          <input value={people} onChange={(e) => setPeople(Math.max(1, Math.min(9999, parseInt(e.target.value, 10) || 1)))} inputMode="numeric" aria-label="People in your group" className="w-16 bg-transparent text-center font-display text-3xl outline-none" />
          <button className="px-5 py-3 text-xl" onClick={() => setPeople((n) => n + 1)} aria-label="More people">+</button>
        </div>
      </section>

      {/* 2. items */}
      <section>
        <h2 className="panel-h mb-4 mt-10"><span className="num">2</span> Pick colours & sizes</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {calc.map((c, i) => {
            const photo = c.p.views[c.it.color]?.front;
            const assigned = c.q.q;
            return (
              <article key={c.p.handle} className="panel flex flex-col">
                <div className="relative mb-4 aspect-square overflow-hidden rounded-2xl bg-paper">
                  {photo && <PaintSwap src={img(photo.src, 700)} splash={c.it.splash} mirror={photo.mirror} alt={`${c.p.title} in ${c.it.color}`} className="absolute inset-0" imgClassName="object-contain" />}
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent">{c.def.label}</span>
                </div>
                <h3 className="font-semibold leading-snug">{c.p.title}</h3>
                <p className="mb-3 text-sm text-white/50">{c.def.where}</p>
                <p className="mb-2 text-xs uppercase tracking-widest text-white/50">Colour: <span key={c.it.color} className="color-tag inline-block text-white">{c.it.color}</span></p>
                <div className="mb-4 flex max-h-28 flex-wrap gap-1 overflow-y-auto">
                  {c.p.colors.map((s) => (
                    <button
                      key={s.name}
                      title={s.name}
                      aria-label={`${c.def.label}: ${s.name}`}
                      aria-pressed={c.it.color === s.name}
                      onClick={(e) => {
                        const r = (e.currentTarget.closest("article")?.querySelector(".aspect-square") as HTMLElement | null)?.getBoundingClientRect();
                        const splash = r ? { hex: s.hex, x: Math.min(110, Math.max(-10, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(110, Math.max(-10, ((e.clientY - r.top) / r.height) * 100)) } : null;
                        patch(i, { color: s.name, splash, qty: {} });
                      }}
                      className="grid h-8 w-8 place-items-center rounded-full transition-transform hover:scale-110"
                    >
                      <span key={c.it.color === s.name ? "on" : "off"} className={c.it.color === s.name ? "swatch-pop" : ""}><Dot s={s} size={22} active={c.it.color === s.name} /></span>
                    </button>
                  ))}
                </div>
                <div className="mb-2 flex items-center justify-between">
                  <span className={`text-xs font-semibold uppercase tracking-widest ${assigned === people ? "text-accent" : "text-white/50"}`}>{assigned} / {people} people</span>
                  <button onClick={() => autoFill(i)} className="text-xs font-semibold uppercase tracking-widest text-accent underline underline-offset-4">Fill for {people}</button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {c.sizes.map((s) => (
                    <label key={s} className={`rounded-xl border p-1.5 text-center ${c.it.qty[s] ? "border-accent bg-accent/[0.06]" : "border-white/10"}`}>
                      <span className="block text-[11px] font-semibold">{s}</span>
                      <input type="number" min={0} inputMode="numeric" placeholder="0" value={c.it.qty[s] || ""} disabled={!c.vfor(s)?.available} onChange={(e) => patch(i, { qty: { ...c.it.qty, [s]: Math.max(0, parseInt(e.target.value, 10) || 0) } })} aria-label={`${c.def.label} quantity ${s}`} className="w-full bg-transparent text-center outline-none disabled:opacity-30" />
                    </label>
                  ))}
                </div>
                {perItem && (
                  <label className="mt-4 block cursor-pointer rounded-xl border border-dashed border-accent/50 p-3 text-center text-sm">
                    {c.it.file ? <>✓ {c.it.file.name}</> : <>Upload artwork for this item</>}
                    <input type="file" hidden accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps" onChange={(e) => patch(i, { file: e.target.files?.[0] ?? null })} />
                  </label>
                )}
                <p className="mt-auto pt-4 text-right text-sm text-white/60">{c.q.q ? <>{money(c.q.total / 100)} · {money(c.q.each / 100)} each</> : "—"}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. logo */}
      <section className="panel">
        <h2 className="panel-h"><span className="num">3</span> Upload your logo</h2>
        {!perItem && (
          <label className="dropzone block cursor-pointer rounded-2xl p-6 text-center">
            <span className="mb-1 block text-3xl">⬆</span>
            <span className="block font-semibold">{logo ? `✓ ${logo.name}` : "Upload your logo"}</span>
            <span className="block text-xs text-white/50">One logo for every item. PNG, JPG, PDF, AI, EPS or SVG.</span>
            <input type="file" hidden accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />
          </label>
        )}
        <p className="mt-3 rounded-xl border border-accent/20 bg-accent/[0.05] p-3 text-sm text-white/75">✓ Our graphics team will clean up your logo for free, and you&apos;ll get a proof before we print.</p>
        <div className="mt-3 flex flex-col gap-2 text-sm text-white/70">
          <label className="flex items-center gap-3"><input type="checkbox" checked={perItem} onChange={(e) => setPerItem(e.target.checked)} className="accent-[#e8ff3a]" /> Use different artwork on each item</label>
          <label className="flex items-center gap-3"><input type="checkbox" checked={emailLater} onChange={(e) => setEmailLater(e.target.checked)} className="accent-[#e8ff3a]" /> I&apos;ll email my logo after checkout</label>
        </div>
      </section>

      {/* 4. total */}
      <section className="panel relative overflow-hidden">
        <h2 className="panel-h"><span className="num">4</span> Your total</h2>
        <div className="space-y-2 text-sm">
          {calc.map((c) => (
            <div key={c.p.handle} className="flex justify-between gap-4">
              <span className="text-white/65">{c.def.label} · {c.q.q} pcs · {c.it.color}</span>
              <span>{c.q.q ? money(c.q.total / 100) : "—"}</span>
            </div>
          ))}
          <p className="text-xs text-white/40">Includes decoration and one-time setup for each item.</p>
          <div className="flex items-end justify-between border-t border-white/10 pt-3">
            <span className="text-white/60">{pieces} pieces</span>
            <span className="font-display text-5xl">{money(total / 100)}</span>
          </div>
        </div>
        {msg && <p className="mt-3 rounded-xl bg-red-500/15 p-3 text-sm text-red-100">{msg}</p>}
        <button onClick={addAll} disabled={!!busy} className="btn-primary mt-4 w-full justify-center text-base disabled:opacity-60">{busy || "Add bundle to cart"}</button>
        {done && <p className="pop absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-full bg-accent py-3 text-center font-display text-3xl uppercase text-ink shadow-2xl">Bundle added 🏁</p>}
      </section>
    </div>
  );
}
