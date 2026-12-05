// Image helpers for the studio: loading, background removal, text rendering, mockups.

export function loadImage(src: string, cors = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    if (cors) im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("Image failed to load"));
    im.src = src;
  });
}

// Remove a plain background: sample the four corners and clear pixels close to that colour.
export async function removeBackground(src: string, tolerance = 42): Promise<{ src: string; ar: number } | null> {
  const im = await loadImage(src);
  const scale = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
  const w = Math.max(1, Math.round(im.naturalWidth * scale));
  const h = Math.max(1, Math.round(im.naturalHeight * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(im, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const at = (x: number, y: number) => { const i = (y * w + x) * 4; return [px[i], px[i + 1], px[i + 2], px[i + 3]]; };
  const corners = [at(1, 1), at(w - 2, 1), at(1, h - 2), at(w - 2, h - 2)];
  if (corners.some((k) => k[3] < 10)) return null; // already transparent
  const bg = [0, 1, 2].map((ch) => corners.reduce((a, k) => a + k[ch], 0) / 4);
  const dist = (k: number[]) => Math.hypot(k[0] - bg[0], k[1] - bg[1], k[2] - bg[2]);
  if (corners.some((k) => dist(k) > tolerance)) return null; // no plain background
  const soft = tolerance * 1.6;
  for (let i = 0; i < px.length; i += 4) {
    const d = Math.hypot(px[i] - bg[0], px[i + 1] - bg[1], px[i + 2] - bg[2]);
    if (d <= tolerance) px[i + 3] = 0;
    else if (d < soft) px[i + 3] = Math.round(px[i + 3] * ((d - tolerance) / (soft - tolerance)));
  }
  ctx.putImageData(data, 0, 0);
  return { src: c.toDataURL("image/png"), ar: w / h };
}

export async function renderText(text: string, family: string, color: string): Promise<{ src: string; ar: number }> {
  const size = 200;
  try { await document.fonts.load(`${size}px ${family}`); } catch {}
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  ctx.font = `${size}px ${family}`;
  const m = ctx.measureText(text);
  const pad = size * 0.12;
  c.width = Math.ceil(m.width + pad * 2);
  c.height = Math.ceil(size * 1.3 + pad);
  ctx.font = `${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, pad, c.height / 2);
  return { src: c.toDataURL("image/png"), ar: c.width / c.height };
}

// Placeholder tile for files the browser cannot preview (PDF, AI, EPS).
export function fileTile(name: string): { src: string; ar: number } {
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 600;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(232,255,58,0.18)";
  ctx.fillRect(0, 0, 600, 600);
  ctx.strokeStyle = "#e8ff3a";
  ctx.setLineDash([24, 16]);
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 580, 580);
  ctx.fillStyle = "#111";
  ctx.font = "bold 64px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("YOUR ART", 300, 270);
  ctx.font = "36px sans-serif";
  ctx.fillText(name.length > 22 ? name.slice(0, 20) + "…" : name, 300, 340);
  return { src: c.toDataURL("image/png"), ar: 1 };
}

export type MockLayer = { src: string; ar: number; x: number; y: number; w: number; rot: number };
export type MockArea = { box: { x: number; y: number; w: number; h: number }; layers: MockLayer[] };

// Flatten the garment photo and the placed artwork into one PNG for the shop.
export async function renderMockup(photo: string, mirror: boolean, areas: MockArea[], width = 1200): Promise<Blob | null> {
  try {
    const g = await loadImage(photo, true);
    const w = width;
    const h = Math.round((g.naturalHeight / g.naturalWidth) * w);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.save();
    if (mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(g, 0, 0, w, h);
    ctx.restore();
    for (const a of areas) {
      const bx = a.box.x * w, by = a.box.y * h, bw = a.box.w * w;
      for (const l of a.layers) {
        const im = await loadImage(l.src);
        const lw = l.w * bw;
        const lh = lw / l.ar;
        ctx.save();
        ctx.translate(bx + l.x * bw, by + l.y * a.box.h * h);
        ctx.rotate((l.rot * Math.PI) / 180);
        ctx.drawImage(im, -lw / 2, -lh / 2, lw, lh);
        ctx.restore();
      }
    }
    return await new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  } catch {
    return null; // e.g. the photo host did not allow cross-origin drawing
  }
}

export async function thumbnail(blob: Blob | null, fallback: string): Promise<string> {
  if (!blob) return fallback;
  try {
    const im = await loadImage(URL.createObjectURL(blob));
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = Math.round((im.naturalHeight / im.naturalWidth) * 320);
    c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.75);
  } catch {
    return fallback;
  }
}
