"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const LINES = ["Warming up the press…", "Threading the needle…", "Mixing the ink…", "Lining up the logo…", "Checking the flag…"];

// The CC mark, spinning like a wheel over a checkered track that fills up.
export function MarkLoader({ label = true, line = 0 }: { label?: boolean; line?: number }) {
  return (
    <div className="flex flex-col items-center gap-5" role="status" aria-label="Loading">
      <div className="relative">
        <span className="mark-shadow" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cc-mark-white.png" alt="" width={84} height={84} className="mark-bounce" />
        <span className="speed-lines" aria-hidden><i /><i /><i /></span>
      </div>
      <div className="track" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }} />)}
      </div>
      {label && <p className="loader-line text-xs uppercase tracking-[0.35em] text-white/60">{LINES[line % LINES.length]}</p>}
    </div>
  );
}

// Watches internal link clicks: a CC mark races along the top while the next page loads,
// and if it takes a moment, a playful full loader takes over.
function NavLoaderInner() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<"idle" | "going" | "slow" | "done">("idle");
  const [line, setLine] = useState(0);
  const timers = useRef<number[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      clear();
      setLine(Math.floor(Math.random() * LINES.length));
      setState("going");
      timers.current.push(window.setTimeout(() => setState((s) => (s === "going" ? "slow" : s)), 450));
      timers.current.push(window.setTimeout(() => setState("idle"), 10000));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the route arrived: finish the race
    setState((s) => (s === "idle" ? s : "done"));
    timers.current.push(window.setTimeout(() => setState("idle"), 450));
  }, [pathname, search]);

  if (state === "idle") return null;
  return (
    <>
      <div className={`nav-race ${state === "done" ? "nav-race-done" : ""}`} aria-hidden>
        <span className="nav-race-fill" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cc-mark-white.png" alt="" className="nav-race-car" />
      </div>
      {state === "slow" && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 backdrop-blur-sm fade-in">
          <MarkLoader line={line} />
        </div>
      )}
    </>
  );
}

export function NavLoader() {
  return (
    <Suspense fallback={null}>
      <NavLoaderInner />
    </Suspense>
  );
}

// First visit in a session: a short intro. Pure CSS, so it clears itself even before
// JavaScript runs; an inline script in <head> skips it on later page loads.
export function Intro() {
  return (
    <div className="intro" aria-hidden>
      <div className="intro-tiles">{Array.from({ length: 48 }, (_, i) => <span key={i} style={{ animationDelay: `${1150 + ((i % 8) + Math.floor(i / 8)) * 35}ms` }} />)}</div>
      <div className="intro-core">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cc-mark-white.png" alt="" width={120} height={120} className="intro-mark" />
          <span className="speed-lines intro-lines"><i /><i /><i /></span>
        </div>
        <p className="intro-word font-display">
          {"CHECKERED".split("").map((c, i) => <span key={i} style={{ animationDelay: `${380 + i * 40}ms` }}>{c}</span>)}
        </p>
        <p className="intro-sub">{"CUSTOMS".split("").map((c, i) => <span key={i} style={{ animationDelay: `${700 + i * 40}ms` }}>{c}</span>)}</p>
      </div>
    </div>
  );
}

export const introScript = `try{if(sessionStorage.getItem("cc-intro"))document.documentElement.classList.add("intro-seen");else sessionStorage.setItem("cc-intro","1")}catch(e){}`;
