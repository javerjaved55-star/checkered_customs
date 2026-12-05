"use client";

import type { Swatch } from "@/lib/types";

export function Dot({ s, size = 16, active = false }: { s: Swatch; size?: number; active?: boolean }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full ring-offset-2 ring-offset-ink transition ${active ? "ring-2 ring-accent" : "ring-1 ring-white/25"}`}
      style={{ width: size, height: size, background: s.hex }}
      aria-hidden
    />
  );
}

// Compact row of colour dots for cards; hovering one previews that colour's photo.
export default function Swatches({ swatches, total, onPreview }: { swatches: Swatch[]; total: number; onPreview?: (s: Swatch | null) => void }) {
  if (!total) return null;
  return (
    <div className="flex items-center gap-1.5" onPointerLeave={() => onPreview?.(null)}>
      {swatches.map((s) => (
        <button
          key={s.name}
          type="button"
          title={s.name}
          aria-label={`Preview ${s.name}`}
          onPointerEnter={() => onPreview?.(s)}
          onFocus={() => onPreview?.(s)}
          className="grid h-6 w-6 place-items-center"
        >
          <Dot s={s} size={14} />
        </button>
      ))}
      {total > swatches.length && <span className="ml-1 text-xs text-white/50">+{total - swatches.length}</span>}
    </div>
  );
}
