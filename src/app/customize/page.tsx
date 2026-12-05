import type { Metadata } from "next";
import StudioPicker from "@/components/studio/StudioPicker";
import { bestSellers, studioCards } from "@/lib/catalog";

export const metadata: Metadata = { title: "Design studio" };

export default function CustomizeIndex() {
  const best = new Set(bestSellers.map((c) => c.handle));
  const sorted = [...studioCards].sort((a, b) => Number(best.has(b.handle)) - Number(best.has(a.handle)));
  return (
    <section className="min-h-svh bg-ink px-5 pb-28 pt-32 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <p className="text-xs uppercase tracking-[0.35em] text-accent">Design studio</p>
        <h1 className="font-display text-5xl uppercase md:text-8xl">Pick a blank.<br /><span className="text-outline">Make it yours.</span></h1>
        <p className="mb-10 mt-4 max-w-xl text-white/65">Choose a product, drop your logo on it, move it where you want and see the price live.</p>
        <StudioPicker cards={sorted} />
      </div>
    </section>
  );
}
