import Link from "next/link";
import { store } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink px-5 pb-10 pt-24 md:px-10">
      <div className="mx-auto max-w-[1600px]">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <h2 className="font-display text-6xl uppercase leading-[0.85] md:text-[8vw]">Ready to<br /><span className="text-accent">ride?</span></h2>
          <Link href="/shop" className="btn-primary self-start text-lg md:self-auto">Shop the full store →</Link>
        </div>
        <div className="checker-strip my-16" aria-hidden />
        <div className="flex flex-col justify-between gap-4 text-sm text-white/50 md:flex-row">
          <p>© {store.name}. Checkout powered by Shopify.</p>
          <div className="flex gap-6">
            <Link href="/shop" className="hover:text-white">Shop</Link>
            <a href={`https://${store.domain}/policies/refund-policy`} className="hover:text-white">Returns</a>
            <a href={`https://${store.domain}/policies/shipping-policy`} className="hover:text-white">Shipping</a>
            <a href={`https://${store.domain}/pages/contact`} className="hover:text-white">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
