"use client";

import Link from "next/link";
import { ViewTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { useCart } from "../CartProvider";
import { Dot } from "../Swatches";
import { img } from "@/lib/img";
import { money } from "@/lib/money";
import { store } from "@/lib/config";
import type { StudioProduct } from "@/lib/types";
import {
  STITCH_OPTIONS, areaBox, decoLabel, defaultPrintSize, designItems, kindOf, newDesignId, quote,
  type Area, type FeeVariants, type Method, type SizeLine, type UsedLoc, type View,
} from "@/lib/studio";
import PaintSwap, { type Splash } from "../PaintSwap";
import { fileTile, loadImage, removeBackground, renderMockup, renderText, thumbnail } from "./art";

type Layer = {
  id: string;
  kind: "img" | "text";
  name: string;
  src: string;
  ar: number;
  x: number; // centre, fraction of the print box
  y: number;
  w: number; // width, fraction of the print box
  rot: number;
  orig?: { src: string; ar: number };
  clean?: { src: string; ar: number };
  bgOff?: boolean;
  text?: string;
  font?: string;
  color?: string;
  preview?: boolean; // browser can render it (false for PDF/AI/EPS)
};
type Loc = { method: Method; stitches: number; layers: Layer[] };
type Font = { label: string; family: string };

const VIEW_LABEL: Record<View, string> = { front: "Front", back: "Back", left: "Left", right: "Right" };
const PREVIEWABLE = /^image\/(png|jpe?g|webp|svg\+xml)$/;
const ACCEPT = ".png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps";
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function Studio({ p, fees, fonts }: { p: StudioProduct; fees: FeeVariants; fonts: Font[] }) {
  const { addDesign } = useCart();
  const kind = kindOf(p.type, p.title);
  const firstColor = p.colors.find((c) => p.variants.some((v) => v.color === c.name && v.available))?.name ?? p.colors[0]?.name ?? "Default";

  const [color, setColor] = useState(firstColor);
  const [view, setView] = useState<View>("front");
  const [selArea, setSelArea] = useState(p.areas[0].id);
  const [locs, setLocs] = useState<Record<string, Loc>>({});
  const [sel, setSel] = useState<{ area: string; id: string } | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [emailLater, setEmailLater] = useState(false);
  const [notes, setNotes] = useState("");
  const [text, setText] = useState("");
  const [font, setFont] = useState(fonts[0]?.family ?? "sans-serif");
  const [tcolor, setTcolor] = useState("#111111");
  const [dragOver, setDragOver] = useState(false);
  const [guides, setGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [stampId, setStampId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");
  const [party, setParty] = useState(0);
  const [uploadsOn, setUploadsOn] = useState<boolean | null>(null);
  const [photoAr, setPhotoAr] = useState(1);
  const [splash, setSplash] = useState<Splash | null>(null);
  const [history, setHistory] = useState<Record<string, Loc>[]>([]);
  const [future, setFuture] = useState<Record<string, Loc>[]>([]);

  const files = useRef<Record<string, File>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/upload").then((r) => r.json()).then((j) => setUploadsOn(Boolean(j.enabled))).catch(() => setUploadsOn(false));
  }, []);

  // ---- derived -----------------------------------------------------------------
  const photos = useMemo(() => p.views[color] ?? {}, [p.views, color]);
  const views = useMemo(() => (["front", "back", "left", "right"] as View[]).filter((v) => photos[v] && p.areas.some((a) => a.view === v)), [photos, p.areas]);
  const curView = views.includes(view) ? view : views[0] ?? "front";
  const photo = photos[curView];
  const boxOf = useCallback((a: Area) => areaBox(a, photos[a.view], p.type, p.title), [photos, p.type, p.title]);
  const area = (id: string) => p.areas.find((a) => a.id === id)!;
  const loc = (id: string): Loc => locs[id] ?? { method: kind === "hat" || kind === "beanie" ? "embroidery" : "print", stitches: 5000, layers: [] };

  const sizes = p.sizes.filter((s) => p.variants.some((v) => v.color === color && v.size === s));
  const vfor = (s: string) => p.variants.find((v) => v.color === color && v.size === s);
  const base = sizes[0] ? vfor(sizes[0]) : undefined;
  const lines: SizeLine[] = sizes.map((s) => ({ size: s, qty: qty[s] || 0, blankCents: vfor(s)?.cents ?? 0, variantId: vfor(s)?.id ?? 0 }));

  const usedLocs: UsedLoc[] = useMemo(() => {
    const withArt = p.areas.filter((a) => locs[a.id]?.layers.length);
    const list = withArt.length ? withArt : emailLater ? [area(selArea)] : [];
    return list.map((a) => ({ id: a.id, label: a.label, method: loc(a.id).method, psize: defaultPrintSize(a, kind), stitches: loc(a.id).stitches }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locs, emailLater, selArea, p.areas, kind]);
  const q = quote(lines, usedLocs);
  const selLayer = sel ? locs[sel.area]?.layers.find((l) => l.id === sel.id) : undefined;

  // ---- history -----------------------------------------------------------------
  const commit = (next: Record<string, Loc>) => {
    setHistory((h) => [...h.slice(-40), locs]);
    setFuture([]);
    setLocs(next);
  };
  const undo = () => { const prev = history.at(-1); if (!prev) return; setFuture((f) => [locs, ...f]); setHistory((h) => h.slice(0, -1)); setLocs(prev); setSel(null); };
  const redo = () => { const nx = future[0]; if (!nx) return; setHistory((h) => [...h, locs]); setFuture((f) => f.slice(1)); setLocs(nx); setSel(null); };

  const updateLayer = (areaId: string, id: string, patch: Partial<Layer>, record = false) => {
    const L = loc(areaId);
    const next = { ...locs, [areaId]: { ...L, layers: L.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) } };
    if (record) commit(next);
    else setLocs(next);
  };
  const setLocField = (areaId: string, patch: Partial<Loc>) => commit({ ...locs, [areaId]: { ...loc(areaId), ...patch } });
  const removeLayer = (areaId: string, id: string) => {
    const L = loc(areaId);
    commit({ ...locs, [areaId]: { ...L, layers: L.layers.filter((l) => l.id !== id) } });
    delete files.current[id];
    setSel(null);
  };

  const fitW = (a: Area, ar: number, want: number) => {
    const b = boxOf(a);
    // the layer's height (w * box width * photo ratio / layer ratio) must fit the box too
    const maxW = Math.min(1, (ar * b.h) / (b.w * photoAr));
    return clamp(Math.min(want, maxW), 0.05, 1);
  };

  const addLayer = (areaId: string, layer: Omit<Layer, "x" | "y" | "w" | "rot"> & Partial<Layer>, at?: { x: number; y: number }) => {
    const a = area(areaId);
    const w = fitW(a, layer.ar, a.big ? 0.7 : 0.85);
    const L = loc(areaId);
    const full: Layer = { x: at?.x ?? 0.5, y: at?.y ?? (a.big ? 0.42 : 0.5), w, rot: 0, ...layer };
    commit({ ...locs, [areaId]: { ...L, layers: [...L.layers, full] } });
    setSel({ area: areaId, id: full.id });
    setSelArea(areaId);
    setView(a.view);
    setStampId(full.id);
    setTimeout(() => setStampId(null), 900);
  };

  // ---- uploads -----------------------------------------------------------------
  const addFile = async (file: File, target?: { area: string; x: number; y: number }) => {
    setMsg("");
    if (file.size > 25 * 1024 * 1024) return setMsg("That file is over 25 MB. Try a smaller export.");
    const ok = PREVIEWABLE.test(file.type) || /\.(pdf|ai|eps)$/i.test(file.name);
    if (!ok) return setMsg("Use a PNG, JPG, SVG, WEBP, PDF, AI or EPS file.");
    const id = uid();
    files.current[id] = file;
    let src: string, ar: number, previewable = true;
    if (PREVIEWABLE.test(file.type)) {
      src = URL.createObjectURL(file);
      try {
        const im = await loadImage(src);
        ar = im.naturalWidth / im.naturalHeight || 1;
      } catch {
        return setMsg("We could not read that image. Try a PNG or JPG.");
      }
    } else {
      ({ src, ar } = fileTile(file.name));
      previewable = false;
    }
    addLayer(target?.area ?? selArea, { id, kind: "img", name: file.name, src, ar, orig: { src, ar }, preview: previewable }, target);
  };

  const addTextLayer = async () => {
    const t = text.trim();
    if (!t) return;
    const r = await renderText(t, font, tcolor);
    addLayer(selArea, { id: uid(), kind: "text", name: t, text: t, font, color: tcolor, src: r.src, ar: r.ar });
    setText("");
  };

  const toggleBg = async (l: Layer, areaId: string) => {
    if (l.kind !== "img" || !l.preview) return;
    if (l.bgOff) return updateLayer(areaId, l.id, { bgOff: false, src: l.orig!.src, ar: l.orig!.ar }, true);
    setBusy("Removing background…");
    const clean = l.clean ?? (await removeBackground(l.orig!.src).catch(() => null));
    setBusy("");
    if (!clean) return setMsg("No plain background found. Our art team will clean it up for you.");
    updateLayer(areaId, l.id, { bgOff: true, clean, src: clean.src, ar: clean.ar }, true);
  };

  // ---- drag, resize, rotate ------------------------------------------------------
  const startGesture = (e: React.PointerEvent, a: Area, l: Layer, mode: "move" | "scale" | "rotate") => {
    e.preventDefault();
    e.stopPropagation();
    setSel({ area: a.id, id: l.id });
    setSelArea(a.id);
    const stage = stageRef.current!.getBoundingClientRect();
    const b = boxOf(a);
    const box = { left: stage.left + b.x * stage.width, top: stage.top + b.y * stage.height, w: b.w * stage.width, h: b.h * stage.height };
    const start = { x: e.clientX, y: e.clientY, l };
    const cx = box.left + l.x * box.w;
    const cy = box.top + l.y * box.h;
    const startDist = Math.hypot(e.clientX - cx, e.clientY - cy) || 1;
    setHistory((h) => [...h.slice(-40), locs]);
    setFuture([]);
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent) => {
      if (mode === "move") {
        let x = start.l.x + (ev.clientX - start.x) / box.w;
        let y = start.l.y + (ev.clientY - start.y) / box.h;
        const hw = start.l.w / 2;
        const hh = (start.l.w * box.w) / start.l.ar / box.h / 2;
        x = clamp(x, Math.min(hw, 0.5), Math.max(1 - hw, 0.5));
        y = clamp(y, Math.min(hh, 0.5), Math.max(1 - hh, 0.5));
        const sv = Math.abs(x - 0.5) < 0.035;
        const sh = Math.abs(y - 0.5) < 0.035;
        if (sv) x = 0.5;
        if (sh) y = 0.5;
        setGuides({ v: sv, h: sh });
        updateLayer(a.id, l.id, { x, y });
      } else if (mode === "scale") {
        const d = Math.hypot(ev.clientX - cx, ev.clientY - cy);
        const maxW = Math.min(1, (box.h * start.l.ar) / box.w);
        const w = clamp(start.l.w * (d / startDist), 0.06, maxW);
        const hw = w / 2, hh = (w * box.w) / start.l.ar / box.h / 2;
        updateLayer(a.id, l.id, { w, x: clamp(start.l.x, hw, 1 - hw), y: clamp(start.l.y, hh, 1 - hh) });
      } else {
        let deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
        deg = ((deg + 540) % 360) - 180;
        for (const s of [-180, -90, 0, 90, 180]) if (Math.abs(deg - s) < 5) deg = s;
        updateLayer(a.id, l.id, { rot: Math.round(deg) });
      }
    };
    const up = () => {
      setGuides({ v: false, h: false });
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  // Keyboard: arrows nudge, Delete removes, Ctrl/Cmd+Z undoes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (!sel || !selLayer) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeLayer(sel.area, sel.id); return; }
      const step = e.shiftKey ? 0.05 : 0.01;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) { e.preventDefault(); updateLayer(sel.area, sel.id, { x: clamp(selLayer.x + d[0], 0, 1), y: clamp(selLayer.y + d[1], 0, 1) }, true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ---- drop a file right onto the garment ------------------------------------------
  const areaAt = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    const fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
    for (const a of p.areas.filter((a) => a.view === curView)) {
      const b = boxOf(a);
      if (fx >= b.x && fx <= b.x + b.w && fy >= b.y && fy <= b.y + b.h) return { area: a.id, x: (fx - b.x) / b.w, y: (fy - b.y) / b.h };
    }
    const fallback = p.areas.find((a) => a.view === curView && a.big) ?? p.areas.find((a) => a.view === curView);
    return fallback ? { area: fallback.id, x: 0.5, y: fallback.big ? 0.42 : 0.5 } : undefined;
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) addFile(f, areaAt(e.clientX, e.clientY));
  };

  // ---- sizes readout ---------------------------------------------------------------
  const inches = (a: Area, l: Layer) => {
    const b = boxOf(a);
    const wIn = l.w * a.maxW;
    const hIn = ((l.w * b.w) / l.ar / (b.h / photoAr)) * a.maxH;
    return { w: wIn, h: hIn };
  };
  const locSize = (a: Area) => {
    const ls = loc(a.id).layers;
    if (!ls.length) return "";
    const ws = ls.map((l) => inches(a, l));
    return `${Math.max(...ws.map((s) => s.w)).toFixed(1)}" × ${Math.max(...ws.map((s) => s.h)).toFixed(1)}"`;
  };

  // ---- add to cart -----------------------------------------------------------------
  const steps = [
    { label: "Logo", done: usedLocs.length > 0 },
    { label: "Colour", done: true },
    { label: "Sizes", done: q.q > 0 },
  ];

  const addToCart = async () => {
    setMsg("");
    if (!usedLocs.length) return setMsg("Drop your logo on the product, add text, or tick “I’ll email my logo after checkout”.");
    if (!q.q) return setMsg("Enter at least one size quantity.");
    const id = newDesignId();
    const props: Record<string, string> = {};
    const artLinks: string[] = [];
    try {
      setBusy("Packing up your design…");
      // 1. artwork files
      let missingArt = usedLocs.some((l) => !locs[l.id]?.layers.length);
      for (const l of usedLocs) {
        const a = area(l.id);
        props[`Size - ${a.label}`] = locSize(a) || "Up to the shop";
        const layers = locs[l.id]?.layers ?? [];
        for (const [i, ly] of layers.entries()) {
          const suffix = i ? ` ${i + 1}` : "";
          if (ly.kind === "text") {
            props[`Text - ${a.label}${suffix}`] = `${ly.text} (${fonts.find((f) => f.family === ly.font)?.label ?? "font"}, ${ly.color})`;
            continue;
          }
          if (ly.bgOff) props[`Background - ${a.label}${suffix}`] = "Customer removed the background in the preview";
          const f = files.current[ly.id];
          if (f && uploadsOn) {
            setBusy(`Uploading ${f.name}…`);
            try {
              const safe = f.name.replace(/[^\w.\-]+/g, "-").slice(-60);
              const b = await upload(`artwork/${id}-${a.id}-${safe}`, f, { access: "public", handleUploadUrl: "/api/upload" });
              props[`Artwork - ${a.label}${suffix}`] = b.url;
              artLinks.push(b.url);
            } catch {
              missingArt = true;
            }
          } else if (f) {
            missingArt = true;
          }
        }
      }
      if (missingArt) props.Artwork = "Customer will email artwork after checkout";
      if (notes.trim()) props.Notes = notes.trim();

      // 2. mockups of each decorated view
      setBusy("Rendering your mockup…");
      let thumb = img(photos.front?.src ?? p.colors[0]?.image, 400);
      const viewsUsed = Array.from(new Set(usedLocs.map((l) => area(l.id).view)));
      for (const [vi, v] of viewsUsed.entries()) {
        const ph = photos[v];
        if (!ph) continue;
        const areasHere = p.areas.filter((a) => a.view === v && locs[a.id]?.layers.length).map((a) => ({ box: boxOf(a), layers: locs[a.id].layers }));
        const blob = await renderMockup(img(ph.src, 1200), ph.mirror, areasHere);
        if (vi === 0) thumb = await thumbnail(blob, thumb);
        if (blob && uploadsOn) {
          try {
            const b = await upload(`mockups/${id}-${v}.png`, blob, { access: "public", handleUploadUrl: "/api/upload", contentType: "image/png" });
            props[`Mockup - ${VIEW_LABEL[v]}`] = b.url;
          } catch {}
        }
      }

      // 3. the same cart lines the store's own studio creates
      const items = designItems({ id, title: p.title, color, lines, locs: usedLocs, props }, fees).map((it) => ({ variantId: it.variantId, qty: it.qty, properties: it.properties }));
      const sizesText = lines.filter((s) => s.qty > 0).map((s) => `${s.size}×${s.qty}`).join(", ");
      const noteText = [
        `Design ${id}: ${p.title} / ${color}`,
        `Sizes: ${sizesText}`,
        `Decoration: ${usedLocs.map((l) => `${l.label} (${decoLabel(l)})`).join(", ")}`,
        ...Object.entries(props).map(([k, v]) => `${k}: ${v}`),
      ].join("\n");
      const entry = {
        id,
        handle: p.handle,
        title: p.title,
        color,
        thumb,
        pieces: q.q,
        totalCents: q.total,
        summary: [sizesText, usedLocs.map((l) => l.label).join(" + ")],
        items,
        noteText,
      };
      setParty((n) => n + 1);
      setTimeout(() => addDesign(entry), 1300); // let the confetti play before the cart slides in
    } catch (e) {
      setMsg(`Could not add to cart: ${(e as Error).message}`);
    } finally {
      setBusy("");
    }
  };

  // ---- render ------------------------------------------------------------------------
  const areasInView = p.areas.filter((a) => a.view === curView);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10">
      {/* STAGE */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <div
          className={`studio-stage relative overflow-hidden rounded-[2rem] border transition-colors ${dragOver ? "border-accent" : "border-white/10"}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onPointerDown={() => setSel(null)}
        >
          <div className="studio-floor" aria-hidden />
          <div className="relative mx-auto px-4 pb-4 pt-6 md:px-10 lg:pb-24" style={{ maxWidth: `min(100%, calc(70vh * ${photoAr}))` }}>
            <ViewTransition name={`product-${p.handle}`} share="morph" default="none">
              <div ref={stageRef} className="relative select-none" style={{ aspectRatio: photoAr }}>
                {photo && (
                  <PaintSwap
                    src={img(photo.src, 1000)}
                    splash={splash}
                    mirror={photo.mirror}
                    alt={`${p.title} in ${color}, ${VIEW_LABEL[curView]}`}
                    onLoad={(im) => setPhotoAr(im.naturalWidth / im.naturalHeight || 1)}
                    className="pointer-events-none absolute inset-0 rounded-2xl"
                    imgClassName="object-contain"
                  />
                )}

                {areasInView.map((a) => {
                  const b = boxOf(a);
                  const L = loc(a.id);
                  const active = selArea === a.id;
                  return (
                    <div
                      key={a.id}
                      className={`absolute ${preview ? "" : active ? "print-area print-area-on" : "print-area"}`}
                      style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                      onPointerDown={(e) => { e.stopPropagation(); setSelArea(a.id); setSel(null); }}
                    >
                      {!preview && !L.layers.length && (
                        <button
                          onClick={() => { setSelArea(a.id); fileInput.current?.click(); }}
                          className="absolute inset-0 grid place-items-center text-center text-[10px] font-semibold uppercase tracking-wider text-ink/60 md:text-xs"
                        >
                          <span className="rounded-full bg-white/80 px-2 py-1 shadow">{a.big ? `+ ${a.label}` : "+"}</span>
                        </button>
                      )}
                      {active && !preview && (guides.v || guides.h) && sel?.area === a.id && (
                        <>
                          {guides.v && <span className="absolute inset-y-0 left-1/2 w-px bg-accent" />}
                          {guides.h && <span className="absolute inset-x-0 top-1/2 h-px bg-accent" />}
                        </>
                      )}
                      {L.layers.map((l) => {
                        const isSel = sel?.id === l.id && !preview;
                        return (
                          <div
                            key={l.id}
                            className={`absolute touch-none ${isSel ? "z-20" : "z-10"} ${stampId === l.id ? "stamp" : ""}`}
                            style={{
                              left: `${l.x * 100}%`,
                              top: `${l.y * 100}%`,
                              width: `${l.w * 100}%`,
                              aspectRatio: l.ar,
                              transform: `translate(-50%, -50%) rotate(${l.rot}deg)`,
                              cursor: "grab",
                            }}
                            onPointerDown={(e) => startGesture(e, a, l, "move")}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={l.src} alt={l.name} draggable={false} className="pointer-events-none h-full w-full object-contain" />
                            {isSel && (
                              <>
                                <span className="pointer-events-none absolute -inset-1 rounded border-2 border-accent" />
                                <button aria-label="Resize" className="handle -bottom-3 -right-3 cursor-nwse-resize" onPointerDown={(e) => startGesture(e, a, l, "scale")} />
                                <button aria-label="Rotate" className="handle -top-8 left-1/2 -translate-x-1/2 cursor-grab" onPointerDown={(e) => startGesture(e, a, l, "rotate")}>⟳</button>
                                <button aria-label="Remove" className="handle -right-3 -top-3 !bg-white !text-ink" onPointerDown={(e) => { e.stopPropagation(); removeLayer(a.id, l.id); }}>×</button>
                                <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-accent">
                                  {inches(a, l).w.toFixed(1)}&quot; × {inches(a, l).h.toFixed(1)}&quot;
                                </span>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </ViewTransition>
          </div>

          {dragOver && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-accent/10 backdrop-blur-[2px]">
              <p className="rounded-full bg-accent px-6 py-3 font-display text-2xl uppercase text-ink shadow-xl">Drop it on the {kind === "hat" || kind === "beanie" ? "hat" : kind === "bag" ? "bag" : "shirt"}</p>
            </div>
          )}

          {/* view switcher + tools */}
          <div className="relative flex flex-wrap items-center justify-center gap-2 px-4 pb-4 lg:absolute lg:inset-x-0 lg:bottom-4 lg:pb-0">
            {views.map((v) => (
              <button key={v} onClick={() => { setSplash(null); setView(v); setSel(null); }} className={`chip !py-2 ${curView === v ? "chip-on" : "bg-ink/70 backdrop-blur"}`}>
                {VIEW_LABEL[v]}
                {p.areas.some((a) => a.view === v && locs[a.id]?.layers.length) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
              </button>
            ))}
            <span className="mx-1 h-6 w-px bg-white/15" />
            <button onClick={undo} disabled={!history.length} className="chip !py-2 bg-ink/70 disabled:opacity-30" aria-label="Undo">↶</button>
            <button onClick={redo} disabled={!future.length} className="chip !py-2 bg-ink/70 disabled:opacity-30" aria-label="Redo">↷</button>
            <button onClick={() => { setPreview((x) => !x); setSel(null); }} className={`chip !py-2 ${preview ? "chip-on" : "bg-ink/70"}`}>{preview ? "Edit" : "Preview"}</button>
          </div>

          {party > 0 && <Confetti key={party} />}
          {busy && (
            <div className="absolute inset-0 z-30 grid place-items-center bg-ink/60 backdrop-blur-sm">
              <p className="flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-sm"><span className="spinner" /> {busy}</p>
            </div>
          )}
        </div>
        <p className="mt-3 text-center text-xs text-white/40">Drag to move · corner to resize · ⟳ to rotate · arrow keys nudge · Delete removes</p>
      </div>

      {/* PANEL */}
      <div className="space-y-4 pb-28 lg:pb-0">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-accent">Design studio</p>
          <h1 className="mt-2 font-display text-4xl uppercase leading-[0.95] md:text-5xl">{p.title}</h1>
          <div className="mt-4 flex gap-2">
            {steps.map((s, i) => (
              <span key={s.label} className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${s.done ? "bg-accent text-ink" : "bg-white/5 text-white/50"}`}>
                {s.done ? "✓" : i + 1} {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* 1. logo */}
        <section className="panel">
          <h2 className="panel-h"><span className="num">1</span> Add your logo</h2>
          <button
            onClick={() => fileInput.current?.click()}
            className="dropzone group w-full rounded-2xl p-6 text-center"
          >
            <span className="mb-2 block text-3xl transition group-hover:scale-125">⬆</span>
            <span className="block font-semibold">Upload your logo</span>
            <span className="mt-1 block text-xs text-white/50">or drag it straight onto the product · PNG, JPG, SVG, WEBP, PDF, AI, EPS</span>
          </button>
          <input ref={fileInput} type="file" accept={ACCEPT} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) addFile(f); e.target.value = ""; }} />
          {uploadsOn === false && (
            <p className="mt-3 rounded-xl bg-white/5 p-3 text-xs text-white/60">
              You can design with your logo here. Online file upload isn&apos;t switched on yet, so we&apos;ll ask you to email the file after checkout.
            </p>
          )}
          <p className="mt-3 rounded-xl border border-accent/20 bg-accent/[0.05] p-3 text-sm text-white/75">✓ Our graphics team cleans up your logo for free, and you get a proof before we print.</p>
          <label className="mt-3 flex items-start gap-3 text-sm text-white/70">
            <input type="checkbox" checked={emailLater} onChange={(e) => setEmailLater(e.target.checked)} className="mt-1 accent-[#e8ff3a]" />
            <span>I&apos;ll email my logo after checkout<span className="block text-xs text-white/40">We&apos;ll put it on the selected print location and send a proof.</span></span>
          </label>

          <div className="mt-5 border-t border-white/10 pt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/50">Or add text</p>
            <div className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTextLayer()} placeholder="e.g. RACE TEAM" className="field flex-1" maxLength={40} />
              <button onClick={addTextLayer} className="btn-primary !px-5">Add</button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {fonts.map((f) => (
                <button key={f.family} onClick={() => setFont(f.family)} className={`chip !normal-case !tracking-normal ${font === f.family ? "chip-on" : ""}`} style={{ fontFamily: f.family }}>
                  {f.label}
                </button>
              ))}
              <label className="ml-auto flex items-center gap-2 text-xs text-white/60">
                Colour <input type="color" value={tcolor} onChange={(e) => setTcolor(e.target.value)} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent" />
              </label>
            </div>
          </div>

          {selLayer && sel && (
            <div className="mt-5 rounded-2xl bg-white/5 p-4">
              <p className="mb-3 truncate text-sm font-semibold">Selected: {selLayer.name}</p>
              <div className="flex flex-wrap gap-2">
                <button className="chip" onClick={() => updateLayer(sel.area, sel.id, { x: 0.5 }, true)}>Centre</button>
                <button className="chip" onClick={() => updateLayer(sel.area, sel.id, { rot: 0 }, true)}>Straighten</button>
                {selLayer.kind === "img" && selLayer.preview && (
                  <button className={`chip ${selLayer.bgOff ? "chip-on" : ""}`} onClick={() => toggleBg(selLayer, sel.area)}>
                    {selLayer.bgOff ? "✓ Background removed" : "Remove background"}
                  </button>
                )}
                <button className="chip" onClick={() => removeLayer(sel.area, sel.id)}>Delete</button>
              </div>
            </div>
          )}
        </section>

        {/* 2. placement */}
        <section className="panel">
          <h2 className="panel-h"><span className="num">2</span> Placement</h2>
          <div className="grid grid-cols-2 gap-2">
            {p.areas.map((a) => {
              const n = locs[a.id]?.layers.length ?? 0;
              return (
                <button
                  key={a.id}
                  onClick={() => { setSelArea(a.id); setView(a.view); setSel(null); }}
                  className={`rounded-2xl border p-3 text-left transition ${selArea === a.id ? "border-accent bg-accent/[0.06]" : "border-white/10 hover:border-white/30"}`}
                >
                  <span className="block text-sm font-semibold">{a.label}</span>
                  <span className="block text-xs text-white/45">{n ? `${n} item${n > 1 ? "s" : ""} · ${locSize(a)}` : `up to ${a.maxW}" × ${a.maxH}"`}</span>
                </button>
              );
            })}
          </div>
          {(() => {
            const a = area(selArea);
            const L = loc(selArea);
            return (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-white/50">{a.label}:</span>
                {(["print", "embroidery"] as Method[]).map((m) => (
                  <button key={m} onClick={() => setLocField(selArea, { method: m })} className={`chip ${L.method === m ? "chip-on" : ""}`}>{m === "print" ? "Print" : "Embroider"}</button>
                ))}
                {L.method === "embroidery" && (
                  <select value={L.stitches} onChange={(e) => setLocField(selArea, { stitches: +e.target.value })} className="field !py-1.5 text-xs" aria-label="Stitch count">
                    {STITCH_OPTIONS.map((s) => <option key={s} value={s}>{s.toLocaleString()} stitches</option>)}
                  </select>
                )}
                <p className="w-full text-xs text-white/45">
                  {L.method === "embroidery"
                    ? "Stitched logo, great on hats, polos and jackets. $25 one-time digitizing per design."
                    : `${defaultPrintSize(a, kind) === "large" ? "Large" : "Standard"} print. $20 one-time setup per print location.`}
                </p>
              </div>
            );
          })()}
        </section>

        {/* 3. colour */}
        <section className="panel">
          <h2 className="panel-h"><span className="num">3</span> Colour <span key={color} className="color-tag ml-auto flex items-center gap-2 text-sm font-normal normal-case tracking-normal text-white/70"><span className="h-4 w-4 rounded-full ring-1 ring-white/30" style={{ background: p.colors.find((c) => c.name === color)?.hex }} />{color}</span></h2>
          <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
            {p.colors.map((c) => (
              <button
                key={c.name}
                title={c.name}
                aria-label={c.name}
                aria-pressed={color === c.name}
                onClick={(e) => {
                  const r = stageRef.current?.getBoundingClientRect();
                  if (r) {
                    const x = Math.min(110, Math.max(-10, ((e.clientX - r.left) / r.width) * 100));
                    const y = Math.min(110, Math.max(-10, ((e.clientY - r.top) / r.height) * 100));
                    setSplash({ hex: c.hex, x, y });
                  }
                  setColor(c.name);
                }}
                className="grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110"
              >
                <span key={color === c.name ? "on" : "off"} className={color === c.name ? "swatch-pop" : ""}><Dot s={c} size={26} active={color === c.name} /></span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. sizes */}
        <section className="panel">
          <h2 className="panel-h"><span className="num">4</span> Sizes & quantity</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {sizes.map((s) => {
              const v = vfor(s);
              const up = v && base && v.cents > base.cents ? `+${money((v.cents - base.cents) / 100)}` : "";
              return (
                <label key={s} className={`rounded-2xl border p-2 text-center transition ${qty[s] ? "border-accent bg-accent/[0.06]" : "border-white/10"}`}>
                  <span className="block text-xs font-semibold">{s}</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={qty[s] || ""}
                    placeholder="0"
                    disabled={!v?.available}
                    onChange={(e) => setQty((o) => ({ ...o, [s]: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                    className="mt-1 w-full bg-transparent text-center text-lg outline-none disabled:opacity-30"
                    aria-label={`Quantity ${s}`}
                  />
                  <span className="block h-4 text-[10px] text-white/40">{v?.available === false ? "sold out" : up}</span>
                </label>
              );
            })}
          </div>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notes for our team (optional)" className="field mt-4 w-full" />
        </section>

        {/* summary */}
        <section className="panel">
          {q.q ? (
            <div className="space-y-2 text-sm">
              <Row a={`${q.q} × ${p.title} (${color})`} b={money(q.blank / 100)} />
              {usedLocs.length > 0 && <Row a={`Decoration · ${usedLocs.map((l) => `${l.label} (${decoLabel(l)})`).join(", ")}`} b={money(q.deco / 100)} />}
              {q.setupPrint > 0 && <Row a={`Printing setup · $20 × ${q.printLocs}`} b={money(q.setupPrint / 100)} />}
              {q.setupEmb > 0 && <Row a="Embroidery digitizing · one-time" b={money(q.setupEmb / 100)} />}
              <div className="flex items-end justify-between border-t border-white/10 pt-3">
                <span className="text-white/60">Total</span>
                <span className="font-display text-4xl"><Ticker cents={q.total} /></span>
              </div>
              <p className="text-right text-white/60">{money(q.each / 100)} each</p>
              {q.saveEach >= 0.005 && <p className="rounded-xl bg-accent/10 p-2 text-center text-xs text-accent">Add {q.next - q.q} more to save {money(q.saveEach)}/ea 🏁</p>}
            </div>
          ) : (
            <p className="text-sm text-white/60">Enter quantities to see your price. Garments from {money(p.fromPrice)} with a 1-color print.</p>
          )}
          {msg && <p className="mt-3 rounded-xl bg-red-500/15 p-3 text-sm text-red-200">{msg}</p>}
          <button onClick={addToCart} disabled={!!busy} className="btn-primary mt-4 w-full justify-center text-base">Add design to cart</button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href={`/products/${p.handle}`} className="btn-ghost justify-center !text-xs">Product details</Link>
            <Link href={store.links.quoteFor(p.handle)} className="btn-ghost justify-center !text-xs">Get a quote</Link>
          </div>
        </section>
      </div>

      {/* mobile price bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-white/10 bg-ink/90 px-5 py-3 backdrop-blur-md lg:hidden">
        <div className="flex-1">
          <p className="text-xs text-white/50">{q.q ? `${q.q} pcs · ${money(q.each / 100)} each` : "Add sizes to see price"}</p>
          <p className="font-display text-2xl">{q.q ? money(q.total / 100) : "—"}</p>
        </div>
        <button onClick={addToCart} disabled={!!busy} className="btn-primary">Add to cart</button>
      </div>
    </div>
  );
}

function Row({ a, b }: { a: string; b: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-white/65">{a}</span>
      <span>{b}</span>
    </div>
  );
}

// Price that counts up/down to its new value.
function Ticker({ cents }: { cents: number }) {
  const [shown, setShown] = useState(cents);
  const from = useRef(cents);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 450);
      const v = Math.round(a + (cents - a) * (1 - Math.pow(1 - k, 3)));
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = cents;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cents]);
  return <>{money(shown / 100)}</>;
}

// Checkered-flag confetti for a finished design.
// Deterministic scatter so render stays pure.
const rnd = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
const BITS = Array.from({ length: 36 }, (_, i) => ({
  i,
  x: (rnd(i) - 0.5) * 700,
  y: -200 - rnd(i + 50) * 300,
  r: rnd(i + 100) * 720 - 360,
  d: rnd(i + 150) * 0.2,
  c: ["#e8ff3a", "#ffffff", "#111111"][i % 3],
}));

function Confetti() {
  const bits = BITS;
  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      <p className="pop absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-accent px-6 py-3 font-display text-3xl uppercase text-ink shadow-2xl">Added to cart 🏁</p>
      {bits.map((b) => (
        <span
          key={b.i}
          className="confetti"
          style={{ "--x": `${b.x}px`, "--y": `${b.y}px`, "--r": `${b.r}deg`, animationDelay: `${b.d}s`, background: b.c } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
