import Hero from "@/components/Hero";
import Gallery3D from "@/components/Gallery3D";
import Ticker from "@/components/Ticker";
import { Collections, HowItWorks, Industries } from "@/components/Sections";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";
import Link from "next/link";
import { bestSellers, cards, collections } from "@/lib/catalog";

export default function Home() {
  const promo = cards.filter((c) => c.kind === "promo" && c.image).slice(0, 8);
  return (
    <>
      <Hero featured={bestSellers.slice(0, 3)} total={cards.length} />
      <Ticker />
      <Gallery3D items={bestSellers} kicker="Scroll to browse" title="Best sellers" />
      <Collections items={collections} />
      <HowItWorks />
      <section className="bg-ink px-5 py-24 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-accent">Giveaways & promo</p>
              <h2 className="font-display text-4xl uppercase md:text-6xl">Bulk pricing, your logo</h2>
            </div>
            <Link href="/shop?c=promo" className="btn-ghost self-start md:self-auto">All promo products →</Link>
          </div>
          <Reveal className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {promo.map((c) => <ProductCard key={c.handle} c={c} />)}
          </Reveal>
        </div>
      </section>
      <Industries />
      <Footer />
    </>
  );
}
