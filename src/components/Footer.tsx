import Link from "next/link";
import { store } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink px-5 pb-10 pt-20 md:px-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="font-display text-5xl uppercase leading-[0.9] md:text-7xl">Got a logo?<br /><span className="text-accent">Let&apos;s print it.</span></h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/customize" className="btn-primary">Start designing</Link>
            <Link href="/quote" className="btn-ghost">Get a quote</Link>
          </div>
        </div>
        <div className="checker-strip my-14" aria-hidden />
        <div className="grid grid-cols-2 gap-8 text-sm text-white/60 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <p className="mb-3 font-semibold text-white">{store.name}</p>
            <p>Custom printing & embroidery in {store.location}.</p>
            <p className="mt-3"><a href={store.contact.phoneHref} className="hover:text-white">{store.contact.phone}</a><br /><a href={`mailto:${store.contact.email}`} className="hover:text-white">{store.contact.email}</a></p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Shop</p>
            <Link href="/shop" className="hover:text-white">All products</Link>
            <Link href="/brands" className="hover:text-white">Brands</Link>
            <Link href="/bundles" className="hover:text-white">Bundles</Link>
            <Link href="/reorder" className="hover:text-white">Reorder</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Services</p>
            <Link href="/customize" className="hover:text-white">Design studio</Link>
            <Link href="/services" className="hover:text-white">All services</Link>
            <Link href="/contract-printing" className="hover:text-white">Contract printing</Link>
            <Link href="/wholesale" className="hover:text-white">Wholesale</Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Company</p>
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
            <Link href="/quote" className="hover:text-white">Get a quote</Link>
            <a href={store.contact.instagramHref} target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-white">Policies</p>
            <Link href="/policies/shipping-policy" className="hover:text-white">Shipping</Link>
            <Link href="/policies/refund-policy" className="hover:text-white">Returns</Link>
            <Link href="/policies/privacy-policy" className="hover:text-white">Privacy</Link>
            <Link href="/policies/terms-of-service" className="hover:text-white">Terms</Link>
          </div>
        </div>
        <p className="mt-12 text-xs text-white/40">© {store.name}. Secure checkout by Shopify.</p>
      </div>
    </footer>
  );
}
