"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/gsap";

// Fades and lifts every `.reveal` child into view as it enters the screen.
export default function Reveal({ children, className, deps = [] }: { children: React.ReactNode; className?: string; deps?: unknown[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(".reveal", {
        start: "top 92%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0, rotateX: -12 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }),
      });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <div ref={ref} className={className} style={{ perspective: 1200 }}>{children}</div>;
}
