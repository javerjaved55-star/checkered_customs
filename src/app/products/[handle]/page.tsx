import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import Gallery3D from "@/components/Gallery3D";
import Footer from "@/components/Footer";
import { currency, getProduct, products, related, toDetail } from "@/lib/catalog";
import { img } from "@/lib/img";

export function generateStaticParams() {
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const p = getProduct((await params).handle);
  if (!p) return {};
  const description = p.descriptionHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  return { title: p.title, description, openGraph: { title: p.title, description, images: p.images[0] ? [img(p.images[0].src, 1200)] : [] } };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const p = getProduct((await params).handle);
  if (!p) notFound();
  const d = toDetail(p);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    image: p.images.slice(0, 5).map((i) => i.src),
    brand: { "@type": "Brand", name: p.vendor },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: currency,
      lowPrice: d.price,
      offerCount: p.variants.length,
      availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="bg-ink px-5 pb-20 pt-28 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <ProductView p={d} />
        </div>
      </section>
      <Gallery3D items={related(p)} kicker="Keep browsing" title="You may also like" />
      <Footer />
    </>
  );
}
