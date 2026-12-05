import Link from "next/link";
import { store } from "@/lib/config";

export default function Footer() {
  const l = store.links;
  return (
    <footer className="border-t border-white/10 bg-ink px-5 pb-10 pt-20 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="font-display text-5xl uppercase leading-[0.9] md:text-7xl">Got a logo?<br /><span className="text-accent">Let&apos;s print it.</span></h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/customize" className="btn-primary">Start designing</Link>
            <a href={l.quote} className="btn-ghost">Get a quote</a>
          </div>
        </div>
        <div className="checker-strip my-14" aria-hidden />
        <div className="grid gap-8 text-sm text-white/60 md:grid-cols-4">
          <div>
            <p className="mb-3 font-semibold text-white">{store.name}</p>
            <p>Custom printing & embroidery in {store.location}.</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Shop</p>
            <Link href="/shop" className="hover:text-white">All products</Link>
            <a href={l.bundles} className="hover:text-white">Bundles</a>
            <a href={l.reorder} className="hover:text-white">Reorder</a>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Services</p>
            <Link href="/customize" className="hover:text-white">Design studio</Link>
            <a href={l.contractPrinting} className="hover:text-white">Contract printing</a>
            <a href={l.wholesale} className="hover:text-white">Wholesale</a>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Company</p>
            <a href={l.about} className="hover:text-white">About</a>
            <a href={l.contact} className="hover:text-white">Contact</a>
            <a href={l.quote} className="hover:text-white">Get a quote</a>
          </div>
        </div>
        <p className="mt-12 text-xs text-white/40">© {store.name}. Secure checkout by Shopify.</p>
      </div>
    </footer>
  );
}
