import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Studio from "@/components/studio/Studio";
import { getProduct, studioFees, studioProducts, toStudio } from "@/lib/catalog";
import { studioFonts } from "@/lib/fonts";

export function generateStaticParams() {
  return studioProducts.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/customize/[handle]">): Promise<Metadata> {
  const p = getProduct((await params).handle);
  return p ? { title: `Customize ${p.title}` } : {};
}

export default async function CustomizePage({ params }: PageProps<"/customize/[handle]">) {
  const p = getProduct((await params).handle);
  if (!p || !studioProducts.includes(p)) notFound();
  return (
    <section className="min-h-svh bg-ink px-4 pb-16 pt-24 md:px-8">
      <div className="mx-auto max-w-[1500px]">
        <Studio p={toStudio(p)} fees={studioFees} fonts={studioFonts} />
      </div>
    </section>
  );
}
