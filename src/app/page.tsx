import Hero from "@/components/Hero";
import Gallery3D from "@/components/Gallery3D";
import Ticker from "@/components/Ticker";
import CategoryStack from "@/components/CategoryStack";
import ShopGrid from "@/components/ShopGrid";
import Footer from "@/components/Footer";
import { categories, products } from "@/lib/catalog";

export default function Home() {
  const inStock = [...products].sort((a, b) => Number(b.available) - Number(a.available));
  const cats = categories.map((name) => {
    const items = products.filter((p) => p.type === name);
    return { name, count: items.length, cover: items[0] };
  });

  return (
    <>
      <Hero featured={inStock} />
      <Gallery3D products={inStock.slice(0, 12)} />
      <Ticker />
      <CategoryStack cats={cats} />
      <section className="bg-ink px-5 py-32 md:px-10">
        <div className="mx-auto max-w-[1600px]">
          <p className="text-xs uppercase tracking-[0.4em] text-accent">Everything in store</p>
          <h2 className="mb-12 font-display text-5xl uppercase md:text-8xl">The full lineup</h2>
          <ShopGrid products={products} />
        </div>
      </section>
      <Footer />
    </>
  );
}
