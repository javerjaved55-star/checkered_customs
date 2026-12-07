import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Page } from "@/components/site/Blocks";
import BundleBuilder from "@/components/site/BundleBuilder";
import { bundles } from "@/lib/content";
import { getProduct, studioFees, toStudio } from "@/lib/catalog";
import { img } from "@/lib/img";

export function generateStaticParams() {
  return bundles.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bundles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = bundles.find((x) => x.slug === slug);
  return b ? { title: b.name, description: b.blurb } : {};
}

export default async function BundlePage({ params }: PageProps<"/bundles/[slug]">) {
  const { slug } = await params;
  const b = bundles.find((x) => x.slug === slug);
  if (!b) notFound();
  const products = b.items.map((it) => getProduct(it.handle)).filter(Boolean).map((p) => toStudio(p!));
  if (products.length !== b.items.length) notFound();
  const others = bundles.filter((x) => x.slug !== slug);
  return (
    <Page kicker="Bundle" title={b.name} intro={b.blurb}>
      <div className="mb-10 grid gap-3 md:grid-cols-3">
        {b.items.map((it) => (
          <div key={it.handle} className="flex items-center gap-3 rounded-2xl border border-white/10 p-3">
            <span className="text-accent">✓</span>
            <span><b>{it.label}</b> <span className="text-white/55">· {it.where}</span></span>
          </div>
        ))}
      </div>
      <BundleBuilder bundle={b} products={products} fees={studioFees} />
      <p className="mt-6 text-white/55">Want something different? <Link href="/quote?type=bundle" className="text-accent underline">Get a quote</Link></p>
      <h2 className="mb-6 mt-20 font-display text-4xl uppercase">Other bundles</h2>
      <div className="grid gap-4 md:grid-cols-4">
        {others.map((o) => (
          <Link key={o.slug} href={`/bundles/${o.slug}`} className="group flex items-center gap-4 rounded-2xl border border-white/10 p-3 transition hover:border-accent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img(getProduct(o.items[0].handle)?.images[0]?.src, 160)} alt="" className="h-16 w-16 rounded-xl bg-paper object-cover object-top" />
            <span className="font-semibold leading-tight group-hover:text-accent">{o.name} →</span>
          </Link>
        ))}
      </div>
    </Page>
  );
}
