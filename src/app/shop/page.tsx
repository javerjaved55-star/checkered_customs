import type { Metadata } from "next";
import { Suspense } from "react";
import ShopFromQuery from "./ShopFromQuery";
import Footer from "@/components/Footer";
import { brands, cards } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop all products" };

export default function Shop() {
  return (
    <>
      <section className="min-h-svh bg-ink px-5 pb-28 pt-32 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <h1 className="mb-10 font-display text-5xl uppercase md:text-8xl">Shop all</h1>
          <Suspense fallback={null}>
            <ShopFromQuery cards={cards} brands={brands} />
          </Suspense>
        </div>
      </section>
      <Footer />
    </>
  );
}
