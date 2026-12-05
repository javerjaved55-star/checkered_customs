import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-svh place-items-center bg-ink px-5 text-center">
      <div>
        <p className="font-display text-[25vw] leading-none text-outline">404</p>
        <p className="mb-8 text-white/60">That page took a wrong turn.</p>
        <Link href="/shop" className="btn-primary">Back to the store</Link>
      </div>
    </section>
  );
}
