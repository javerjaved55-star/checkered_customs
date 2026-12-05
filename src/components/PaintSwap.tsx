"use client";

import { useEffect, useRef, useState } from "react";

export type Splash = { hex: string; x: number; y: number }; // x/y: % of the frame where the ink starts

type Layer = { id: number; src: string; splash: Splash | null };

// Swaps product photos with a paint-splash: a wave of the new colour's ink floods out from
// the swatch that was clicked, droplets fly, and the new photo is revealed behind the wave.
// The next photo is decoded first, so the swap never flashes blank.
export default function PaintSwap({
  src,
  splash,
  alt,
  className = "",
  imgClassName = "",
  mirror = false,
  onLoad,
}: {
  src: string;
  splash?: Splash | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  mirror?: boolean;
  onLoad?: (img: HTMLImageElement) => void;
}) {
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, src, splash: null }]);
  const seq = useRef(0);
  const splashRef = useRef(splash);
  useEffect(() => { splashRef.current = splash; }, [splash]);

  useEffect(() => {
    if (layers[layers.length - 1].src === src) return;
    let cancelled = false;
    const im = new Image();
    im.src = src;
    const show = () => {
      if (cancelled) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const id = ++seq.current;
      setLayers((ls) => [...ls.slice(-1), { id, src, splash: reduce ? null : splashRef.current ?? null }]);
      // Drop the old photo once the reveal has finished.
      setTimeout(() => !cancelled && setLayers((ls) => ls.filter((l) => l.id >= id)), 950);
    };
    im.decode().then(show, show);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  return (
    <div className={`overflow-hidden ${/\b(absolute|fixed|relative)\b/.test(className) ? "" : "relative"} ${className}`}>
      {layers.map((l, i) => {
        const top = i === layers.length - 1 && layers.length > 1;
        const s = l.splash;
        const vars = s ? ({ "--ox": `${s.x}%`, "--oy": `${s.y}%`, "--ink": s.hex } as React.CSSProperties) : undefined;
        return (
          <div key={l.id} className="absolute inset-0" style={vars}>
            {top && s && <span className="ink-wave" aria-hidden />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={l.src}
              alt={i === layers.length - 1 ? alt : ""}
              draggable={false}
              onLoad={(e) => i === layers.length - 1 && onLoad?.(e.currentTarget)}
              className={`h-full w-full ${imgClassName} ${top ? (s ? "paint-reveal" : "fade-in") : ""}`}
              style={{ transform: mirror ? "scaleX(-1)" : undefined }}
            />
            {top && s && (
              <span className="pointer-events-none absolute inset-0" aria-hidden>
                {DROPS.map((d) => (
                  <span key={d.i} className="ink-drop" style={{ "--dx": `${d.x}px`, "--dy": `${d.y}px`, "--ds": d.s, animationDelay: `${d.t}ms` } as React.CSSProperties} />
                ))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

const rnd = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const DROPS = Array.from({ length: 14 }, (_, i) => {
  const a = rnd(i) * Math.PI * 2;
  const r = 60 + rnd(i + 20) * 160;
  return { i, x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.5 + rnd(i + 40) * 1.2, t: Math.round(rnd(i + 60) * 120) };
});
