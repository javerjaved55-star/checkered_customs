import type { Metadata } from "next";
import { Suspense } from "react";
import ShopFromQuery from "./ShopFromQuery";
import Footer from "@/components/Footer";
import { products } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop all" };

export default function Shop() {
  return (
    <>
      <section className="min-h-svh bg-ink px-5 pb-32 pt-36 md:px-10">
        <div className="mx-auto max-w-[1600px]">
          <h1 className="mb-12 font-display text-6xl uppercase md:text-9xl">Shop all</h1>
          <Suspense fallback={null}>
            <ShopFromQuery products={products} />
          </Suspense>
        </div>
      </section>
      <Footer />
    </>
  );
}
